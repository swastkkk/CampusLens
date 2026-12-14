
import uuid
import os
import boto3
from decimal import Decimal
from botocore.config import Config

from flask import Flask, jsonify, request
from flask_cors import CORS
from dotenv import load_dotenv
from datetime import datetime, date, timezone
from boto3.dynamodb.conditions import Attr
load_dotenv()

app = Flask(__name__)

CORS(
    app,
    resources={
        r"/*": {
            "origins": [
                "http://localhost:5173",
                "http://127.0.0.1:5173"
                "https://eventlens-51xkpl2pf-swastik-dc41.vercel.app"
                "https://eventlens-fnd73gowa-swastik-dc41.vercel.app"      
                "https://eventlens-one.vercel.app"            
            ]
        }
    }
)


# AWS Configuration
BUCKET_NAME = os.getenv(
    "S3_BUCKET",
    "eventvision-originals"
)

AWS_REGION = os.getenv(
    "AWS_REGION",
    "ap-south-1"
)

TABLE_NAME = os.getenv(
    "IMAGES_TABLE",
    "EventVisionImages"
)

EVENTS_TABLE_NAME = os.getenv(
    "EVENTS_TABLE",
    "EventVisionEvents"
)

# AWS S3 client
s3 = boto3.client(
    "s3",
    region_name=AWS_REGION,
    endpoint_url=f"https://s3.{AWS_REGION}.amazonaws.com",
    config=Config(
        signature_version="s3v4",
        s3={"addressing_style": "virtual"}
    )
)

# Initialize DynamoDB FIRST
dynamodb = boto3.resource(
    "dynamodb",
    region_name=AWS_REGION
)

# Connect DynamoDB tables AFTER initialization
table = dynamodb.Table(TABLE_NAME)
events_table = dynamodb.Table(EVENTS_TABLE_NAME)



def convert_decimals(value):
    """Convert DynamoDB Decimal values into JSON-compatible values."""
    if isinstance(value, list):
        return [convert_decimals(item) for item in value]

    if isinstance(value, dict):
        return {
            key: convert_decimals(item)
            for key, item in value.items()
        }

    if isinstance(value, Decimal):
        return float(value)

    return value


def create_view_url(object_key):
    """Generate a temporary private S3 viewing URL."""
    if not object_key:
        return None

    return s3.generate_presigned_url(
        "get_object",
        Params={
            "Bucket": BUCKET_NAME,
            "Key": object_key
        },
        ExpiresIn=3600
    )


def get_event_status(event):
    """Determine event status using its start and end dates."""
    today = date.today()

    start_date = date.fromisoformat(event["eventDate"])
    end_date = date.fromisoformat(
        event.get("endDate") or event["eventDate"]
    )

    if today < start_date:
        return "upcoming"
    elif today > end_date:
        return "completed"
    return "ongoing"


# CREATE EVENT
@app.route("/events", methods=["POST"])
def create_event():
    data = request.get_json(silent=True) or {}

    name = data.get("name", "").strip()
    description = data.get("description", "").strip()
    venue = data.get("venue", "").strip()
    event_date = data.get("eventDate", "").strip()
    end_date = data.get("endDate", "").strip()

    if not name:
        return jsonify({"error": "Event name is required"}), 400

    if not event_date:
        return jsonify({"error": "Event date is required"}), 400

    try:
        start = date.fromisoformat(event_date)

        if end_date:
            finish = date.fromisoformat(end_date)
        else:
            finish = start

        if finish < start:
            return jsonify({
                "error": "End date cannot be before event date"
            }), 400

        event_id = str(uuid.uuid4())

        event = {
            "eventId": event_id,
            "name": name,
            "description": description,
            "venue": venue,
            "eventDate": event_date,
            "endDate": finish.isoformat(),
            "createdAt": datetime.now(timezone.utc).isoformat(),
            "photoCount": 0
        }

        event["status"] = get_event_status(event)

        events_table.put_item(Item=event)

        return jsonify({
            "status": "success",
            "message": "Event created successfully",
            "event": event
        }), 201

    except ValueError:
        return jsonify({
            "error": "Dates must use YYYY-MM-DD format"
        }), 400

    except Exception:
        app.logger.exception("Could not create event")
        return jsonify({
            "error": "Could not create event"
        }), 500


# GET ALL EVENTS
@app.route("/events", methods=["GET"])
def get_events():
    try:
        result = events_table.scan()
        events = result.get("Items", [])

        for event in events:
            event["status"] = get_event_status(event)

        events.sort(
            key=lambda event: event.get("eventDate", ""),
            reverse=True
        )

        return jsonify({
            "status": "success",
            "count": len(events),
            "events": events
        })

    except Exception:
        app.logger.exception("Could not fetch events")
        return jsonify({
            "error": "Could not fetch events"
        }), 500


# GET ONE EVENT
@app.route("/events/<event_id>", methods=["GET"])
def get_event(event_id):
    try:
        result = events_table.get_item(
            Key={"eventId": event_id}
        )

        event = result.get("Item")

        if not event:
            return jsonify({"error": "Event not found"}), 404

        event["status"] = get_event_status(event)

        return jsonify({
            "status": "success",
            "event": event
        })

    except Exception:
        app.logger.exception("Could not fetch event")
        return jsonify({
            "error": "Could not fetch event"
        }), 500


# GET ALL PHOTOS BELONGING TO ONE EVENT
@app.route("/events/<event_id>/images", methods=["GET"])
def get_event_images(event_id):

    try:
        # First, verify that the event exists
        event_result = events_table.get_item(
            Key={"eventId": event_id}
        )

        event = event_result.get("Item")

        if not event:
            return jsonify({
                "error": "Event not found"
            }), 404

        # Find all images associated with this event
        images = []
        scan_kwargs = {
            "FilterExpression": Attr("eventId").eq(event_id)
        }

        # Continue scanning until all matching records are retrieved
        while True:
            result = table.scan(**scan_kwargs)

            items = result.get("Items", [])

            for item in items:
                item = convert_decimals(item)

                thumbnail_key = item.get("thumbnailKey")
                optimized_key = item.get("optimizedKey")
                original_key = item.get("originalKey")

                # Generate secure viewing URLs
                display_key = (
                    thumbnail_key
                    or optimized_key
                    or original_key
                )

                item["imageUrl"] = create_view_url(display_key)

                item["viewUrl"] = create_view_url(
                    optimized_key or original_key
                )

                images.append(item)

            # Check whether DynamoDB has another page
            last_key = result.get("LastEvaluatedKey")

            if not last_key:
                break

            scan_kwargs["ExclusiveStartKey"] = last_key

        # Latest uploads first
        images.sort(
            key=lambda image: image.get("uploadedAt", ""),
            reverse=True
        )

        return jsonify({
            "status": "success",
            "event": convert_decimals(event),
            "count": len(images),
            "images": images
        })

    except Exception:
        app.logger.exception("Could not fetch event images")

        return jsonify({
            "error": "Could not fetch event images"
        }), 500

@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "EventVision AI Backend Running",
        "status": "success"
    })


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "healthy"})



# EVENT-SPECIFIC UPLOAD API
@app.route("/create-upload-url", methods=["POST"])
def create_upload_url():

    data = request.get_json(silent=True) or {}

    filename = data.get("filename", "")
    content_type = data.get("contentType", "")
    event_id = data.get("eventId", "")

    # Validate filename
    if not filename or "/" in filename or "\\" in filename:
        return jsonify({"error": "Invalid filename"}), 400

    # Validate content type
    if not isinstance(content_type, str) or not content_type.startswith("image/"):
        return jsonify({"error": "Only image files are allowed"}), 400

    # Validate event ID
    if not isinstance(event_id, str) or not event_id.strip():
        return jsonify({"error": "Please select an event"}), 400

    try:
        # Check whether the selected event exists
        event_result = events_table.get_item(
            Key={"eventId": event_id}
        )

        event = event_result.get("Item")

        if not event:
            return jsonify({"error": "Selected event not found"}), 404

        # Generate event-specific S3 object key
        extension = os.path.splitext(filename)[1].lower()

        object_key = (
            f"uploads/{event_id}/{uuid.uuid4().hex}{extension}"
        )

        # Generate secure presigned URL
        upload_url = s3.generate_presigned_url(
            "put_object",
            Params={
                "Bucket": BUCKET_NAME,
                "Key": object_key,
                "ContentType": content_type
            },
            ExpiresIn=300
        )

        return jsonify({
            "status": "success",
            "uploadUrl": upload_url,
            "objectKey": object_key,
            "eventId": event_id
        })

    except Exception:
        app.logger.exception("Could not generate upload URL")

        return jsonify({
            "error": "Could not create upload URL"
        }), 500

# NEW API: FETCH ALL IMAGE RECORDS
@app.route("/images", methods=["GET"])
def get_images():

    try:
        limit = request.args.get("limit", default=100, type=int)
        limit = max(1, min(limit, 100))

        result = table.scan(Limit=limit)
        items = result.get("Items", [])

        # Generate secure viewing URLs
        images = []

        for item in items:

            item = convert_decimals(item)

            thumbnail_key = item.get("thumbnailKey")
            optimized_key = item.get("optimizedKey")
            original_key = item.get("originalKey")

            display_key = (
                thumbnail_key
                or optimized_key
                or original_key
            )

            item["imageUrl"] = create_view_url(display_key)
            item["viewUrl"] = create_view_url(
                optimized_key or original_key
            )

            images.append(item)

        images.sort(
            key=lambda image: image.get("uploadedAt", ""),
            reverse=True
        )

        return jsonify({
            "status": "success",
            "count": len(images),
            "images": images,
            "hasMore": "LastEvaluatedKey" in result
        })

    except Exception:
        app.logger.exception("Could not fetch images")
        return jsonify({
            "error": "Could not fetch images"
        }), 500


# NEW API: FETCH ONE IMAGE
@app.route("/images/<path:image_id>", methods=["GET"])
def get_image(image_id):

    try:
        result = table.get_item(
            Key={"imageId": image_id}
        )

        item = result.get("Item")

        if not item:
            return jsonify({"error": "Image not found"}), 404

        item = convert_decimals(item)

        item["imageUrl"] = create_view_url(
            item.get("thumbnailKey")
            or item.get("optimizedKey")
            or item.get("originalKey")
        )

        item["viewUrl"] = create_view_url(
            item.get("optimizedKey")
            or item.get("originalKey")
        )

        return jsonify({
            "status": "success",
            "image": item
        })

    except Exception:
        app.logger.exception("Could not fetch image")
        return jsonify({
            "error": "Could not fetch image"
        }), 500


# NEW API: GENERATE A VIEWING URL
@app.route("/images/<path:image_id>/view", methods=["GET"])
def view_image(image_id):

    try:
        result = table.get_item(
            Key={"imageId": image_id}
        )

        item = result.get("Item")

        if not item:
            return jsonify({"error": "Image not found"}), 404

        item = convert_decimals(item)

        object_key = (
            item.get("optimizedKey")
            or item.get("originalKey")
        )

        return jsonify({
            "status": "success",
            "viewUrl": create_view_url(object_key)
        })

    except Exception:
        app.logger.exception("Could not generate image URL")
        return jsonify({
            "error": "Could not generate image URL"
        }), 500


if __name__ == "__main__":
    app.run(debug=True, port=5000)
