
import boto3
import os
import io
import urllib.parse
import json

from datetime import datetime, timezone
from decimal import Decimal
from botocore.exceptions import ClientError
from PIL import Image, ImageOps

# AWS clients
s3 = boto3.client("s3", region_name="ap-south-1")

rekognition = boto3.client(
    "rekognition",
    region_name="ap-south-1"
)

dynamodb = boto3.resource(
    "dynamodb",
    region_name="ap-south-1"
)

BUCKET = "eventvision-originals"

TABLE = dynamodb.Table("EventVisionImages")
EVENTS_TABLE = dynamodb.Table("EventVisionEvents")


def lambda_handler(event, context):

    for record in event["Records"]:

        key = urllib.parse.unquote_plus(
            record["s3"]["object"]["key"]
        )

        if not key.startswith("uploads/"):
            continue

        print("STEP 1: Processing:", key)

        # Extract event ID from uploads/<eventId>/<filename>
        key_parts = key.split("/", 2)

        if len(key_parts) != 3 or not key_parts[1] or not key_parts[2]:
            print("Invalid event-specific S3 key:", key)
            continue

        event_id = key_parts[1]

        # Extract original filename
        original_filename = os.path.basename(key)

        # Unique filename for this event
        filename = os.path.splitext(original_filename)[0]

        # Include event ID in all processed object keys
        optimized_key = (
            f"processed/optimized/{event_id}/{filename}.jpg"
        )

        thumbnail_key = (
            f"processed/thumbnails/{event_id}/{filename}.jpg"
        )

        metadata_key = (
            f"processed/metadata/{event_id}/{filename}.json"
        )

        # Download original image
        response = s3.get_object(
            Bucket=BUCKET,
            Key=key
        )

        image_data = response["Body"].read()

        # Open and prepare image
        image = Image.open(io.BytesIO(image_data))
        image = ImageOps.exif_transpose(image)
        image = image.convert("RGB")

        # Generate optimized image
        optimized = image.copy()
        optimized.thumbnail((1280, 1280))

        optimized_buffer = io.BytesIO()

        optimized.save(
            optimized_buffer,
            format="JPEG",
            quality=85,
            optimize=True
        )

        optimized_buffer.seek(0)

        # Generate thumbnail
        thumbnail = image.copy()
        thumbnail.thumbnail((320, 320))

        thumbnail_buffer = io.BytesIO()

        thumbnail.save(
            thumbnail_buffer,
            format="JPEG",
            quality=80,
            optimize=True
        )

        thumbnail_buffer.seek(0)

        # Upload optimized image
        s3.put_object(
            Bucket=BUCKET,
            Key=optimized_key,
            Body=optimized_buffer.getvalue(),
            ContentType="image/jpeg"
        )

        print("STEP 2: Optimized image saved")

        # Upload thumbnail
        s3.put_object(
            Bucket=BUCKET,
            Key=thumbnail_key,
            Body=thumbnail_buffer.getvalue(),
            ContentType="image/jpeg"
        )

        print("STEP 3: Thumbnail saved")

        # Amazon Rekognition
        print("STEP 4: Starting Rekognition")

        ai_response = rekognition.detect_labels(
            Image={
                "S3Object": {
                    "Bucket": BUCKET,
                    "Name": key
                }
            },
            MaxLabels=20,
            MinConfidence=70
        )

        labels = []

        for label in ai_response["Labels"]:
            labels.append({
                "name": label["Name"],
                "confidence": Decimal(
                    str(round(label["Confidence"], 2))
                )
            })

        print("STEP 5: Rekognition completed")
        print("AI LABELS:", labels)

        uploaded_at = datetime.now(
            timezone.utc
        ).isoformat()

        # Create metadata
        metadata = {
            "imageId": key,
            "eventId": event_id,
            "filename": original_filename,
            "originalKey": key,
            "optimizedKey": optimized_key,
            "thumbnailKey": thumbnail_key,
            "labels": [
                {
                    "name": item["name"],
                    "confidence": float(item["confidence"])
                }
                for item in labels
            ],
            "status": "completed",
            "uploadedAt": uploaded_at
        }

        # Save metadata JSON in S3
        s3.put_object(
            Bucket=BUCKET,
            Key=metadata_key,
            Body=json.dumps(metadata).encode("utf-8"),
            ContentType="application/json"
        )

        print("STEP 6: Metadata JSON saved")

        # Save image record only once.
        # This helps prevent duplicate photo counts on S3 retries.
        try:
            TABLE.put_item(
                Item={
                    "imageId": key,
                    "eventId": event_id,
                    "filename": original_filename,
                    "originalKey": key,
                    "optimizedKey": optimized_key,
                    "thumbnailKey": thumbnail_key,
                    "metadataKey": metadata_key,
                    "labels": labels,
                    "status": "completed",
                    "uploadedAt": uploaded_at
                },
                ConditionExpression="attribute_not_exists(imageId)"
            )

            print("STEP 7: DynamoDB image record saved")

            # Increment event photo count for a new image
            EVENTS_TABLE.update_item(
                Key={"eventId": event_id},
                UpdateExpression="ADD photoCount :increment",
                ConditionExpression="attribute_exists(eventId)",
                ExpressionAttributeValues={
                    ":increment": 1
                }
            )

            print("STEP 8: Event photo count updated")

        except ClientError as error:

            error_code = error.response["Error"]["Code"]

            if error_code == "ConditionalCheckFailedException":
                print("Duplicate image event. Skipping photo count increment.")
            else:
                raise

        print("PROCESSING COMPLETED:", filename)

    return {
        "statusCode": 200,
        "body": "Event image processing completed"
    }
