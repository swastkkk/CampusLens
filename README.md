# CampusLens – AI-Powered Event Photo Management Platform

CampusLens is a cloud-based event photo management and discovery platform designed to simplify how colleges, event organizers, photographers, and participants manage and access event photographs.

The platform allows users to upload event photographs, process images automatically using AWS services, organize photographs by events, and discover images using AI-generated image labels.

Built using React, Python Flask, and AWS cloud services, CampusLens provides a scalable foundation for managing large collections of event photographs.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Image Processing Workflow](#image-processing-workflow)
- [AWS Services](#aws-services)
- [Project Structure](#project-structure)
- [Database Design](#database-design)
- [API Overview](#api-overview)
- [Installation and Setup](#installation-and-setup)
- [Environment Variables](#environment-variables)
- [Deployment](#deployment)
- [Security](#security)
- [Current Implementation and Future Enhancements](#current-implementation-and-future-enhancements)

---

## Project Overview

Event photographs are often stored across multiple folders, devices, and cloud storage systems. Finding a particular photograph from a large event collection can be time-consuming.

CampusLens addresses this problem through a centralized cloud-based platform.

Users can:

1. Create and manage events.
2. Upload event photographs.
3. Store original images securely in Amazon S3.
4. Automatically process uploaded photographs.
5. Generate optimized images and thumbnails.
6. Analyze photographs using Amazon Rekognition.
7. Store image metadata and AI-generated labels in DynamoDB.
8. Browse event galleries.
9. Search photographs using available image labels and filenames.
10. Monitor image processing information and event analytics.

---

## Key Features

### 1. Dashboard
- Centralized dashboard for event image management.
- Displays available photo and event statistics.
- Provides quick navigation to major platform features.

### 2. Event Management
- Create and manage events.
- Organize photographs by event.
- View individual event details.
- Track event-related photo information.

### 3. Image Upload
- Upload photographs through the web interface.
- Generate temporary presigned S3 upload URLs.
- Upload files directly from the browser to Amazon S3.
- Avoid routing image file contents through the application backend.

### 4. Automated Image Processing
- Automatically process uploaded images.
- Generate optimized image versions.
- Create thumbnails using Python Pillow.
- Extract image labels using Amazon Rekognition.
- Save processing information and image metadata.

### 5. AI-Based Image Analysis
- Integrates Amazon Rekognition DetectLabels.
- Identifies objects and visual concepts in uploaded images.
- Stores generated labels with image metadata.
- Supports searching through available labels.

### 6. Gallery
- Browse uploaded photographs.
- View image collections.
- Organize and access photographs associated with events.

### 7. AI Photo Search
- Search photographs using filenames and available AI-generated labels.
- Supports keyword-based matching.
- Provides a foundation for future semantic image search.

### 8. Processing Monitoring
- Displays image processing status based on stored metadata.
- Helps track processed image records.

### 9. Analytics
- Displays available event and photo statistics.
- Provides an overview of stored image information.

---

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| Icons | Lucide React |
| Backend | Python |
| Backend Framework | Flask |
| AWS SDK | Boto3 |
| Image Processing | Pillow |
| AI Image Analysis | Amazon Rekognition |
| Object Storage | Amazon S3 |
| Database | Amazon DynamoDB |
| Serverless Backend | AWS Lambda |
| API Management | Amazon API Gateway |
| Logging | Amazon CloudWatch |
| Access Management | AWS IAM |
| Frontend Hosting | Vercel |
| Cloud Region | Asia Pacific (Mumbai) – ap-south-1 |

---

## System Architecture

The current implementation uses a serverless image-processing architecture.

### Current Architecture Flow

1. User interacts with the React frontend hosted on Vercel.
2. Frontend communicates with the backend through Amazon API Gateway.
3. API Gateway invokes the CampusLens backend Lambda.
4. The Flask backend generates a presigned S3 upload URL.
5. The browser uploads the original image directly to Amazon S3.
6. An S3 upload event triggers the EV-ImageProcessor Lambda.
7. Lambda processes the image using Pillow.
8. Amazon Rekognition analyzes the image and extracts labels.
9. Processed images, thumbnails, and metadata are stored in S3.
10. Image and event information is stored in DynamoDB.
11. The frontend retrieves the available information through backend APIs.

### Architecture Diagram

![CampusLens System Architecture](docs/campuslens-architecture.png)

> If the architecture image is stored in a different location, update the image path above.

---

## Image Processing Workflow

CampusLens uses an event-driven processing workflow.

### Step 1: Upload Request

The frontend sends a request to the backend to generate a presigned upload URL.

### Step 2: Direct S3 Upload

The backend generates a temporary presigned PUT URL using Boto3.

The browser uses this URL to upload the original image directly to the private S3 bucket.

### Step 3: S3 Event Notification

When an image is uploaded under the configured `uploads/` prefix, Amazon S3 triggers the image-processing Lambda function.

### Step 4: Image Processing

The `EV-ImageProcessor` Lambda function:

- Retrieves the uploaded image.
- Uses Pillow to process the image.
- Generates optimized image versions.
- Creates thumbnails.
- Uses Amazon Rekognition DetectLabels to identify image content.

### Step 5: Metadata Storage

The processing function stores image-related information in DynamoDB, including available image identifiers, event information, labels, and processing details.

### Step 6: Gallery Display

The frontend retrieves image metadata and uses available S3 presigned URLs to display photographs.

---

## AWS Services

| AWS Service | Purpose | Implementation Status |
|---|---|---|
| Amazon S3 | Original and processed image storage | Implemented |
| AWS Lambda | Backend API and image processing | Implemented |
| Amazon API Gateway | HTTP API access | Implemented |
| Amazon Rekognition | AI image label detection | Implemented |
| Amazon DynamoDB | Event and image metadata | Implemented |
| Amazon CloudWatch | Lambda logging and monitoring | Basic logging implemented |
| AWS IAM | Permissions and execution roles | Implemented |
| Amazon SQS | Decoupled image-processing queue | Planned |
| SQS Dead-Letter Queue | Failed message handling | Planned |
| Amazon ECS Fargate | Container-based image-processing workers | Planned |
| Amazon ECR | Container image registry | Planned |
| ECS Auto Scaling | Queue-depth-based worker scaling | Planned |
| Terraform | Infrastructure as Code | Planned |

**AWS Region:** `ap-south-1` (Mumbai)

---

## Project Structure

The project is organized into frontend and backend components.

```text
CampusLens/
│
├── backend/
│   ├── app.py
│   ├── requirements.txt
│   └── package/
│
├── src/
│   ├── components/
│   │   ├── Sidebar.jsx
│   │   └── Navbar.jsx
│   │
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── Events.jsx
│   │   ├── Upload.jsx
│   │   ├── Gallery.jsx
│   │   ├── AISearch.jsx
│   │   ├── Processing.jsx
│   │   ├── Analytics.jsx
│   │   └── EventDetails.jsx
│   │
│   ├── App.jsx
│   ├── main.jsx
│   └── config.js
│
├── public/
├── docs/
│   └── campuslens-architecture.png
│
├── package.json
├── index.html
├── vite.config.js
├── .gitignore
└── README.md
```

> This is a representative structure. Adjust it to match the actual folders and filenames in your repository.

---

## Database Design

CampusLens uses Amazon DynamoDB for storing structured event and image metadata.

### 1. EventVisionImages

| Attribute | Description |
|---|---|
| imageId | Primary partition key |
| eventId | Associated event identifier |
| Image metadata | Information about uploaded images |
| AI labels | Labels extracted through Rekognition |
| Processing information | Available image processing status |
| Storage information | References to image objects in S3 |

Partition key: `imageId` (String)

### 2. EventVisionEvents

| Attribute | Description |
|---|---|
| eventId | Primary partition key |
| Event information | Event details |
| photoCount | Number of associated photographs |

Partition key: `eventId` (String)

---

## API Overview

The backend exposes HTTP endpoints through Amazon API Gateway.

Current API Gateway endpoint:

```text
https://16xl4h8p3e.execute-api.ap-south-1.amazonaws.com
```

### Main API Operations

| Operation | Purpose |
|---|---|
| Create Upload URL | Generate a presigned S3 upload URL |
| Upload Image | Upload directly to S3 using the generated URL |
| Create Event | Create an event record |
| Get Events | Retrieve event information |
| Get Images | Retrieve image metadata |
| Get Event Details | Retrieve information for a specific event |

> These describe the main application operations. Refer to `backend/app.py` for the exact implemented HTTP paths and methods.

---

## Installation and Setup

### Prerequisites

Install the following:

- Node.js and npm
- Python 3
- Git
- AWS account
- AWS CLI
- An AWS IAM identity with the required project permissions

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR-USERNAME/CampusLens.git
cd CampusLens
```

### 2. Install Frontend Dependencies

```bash
npm install
```

### 3. Configure Frontend Environment

Create a `.env` file in the project root:

```env
VITE_API_URL=https://16xl4h8p3e.execute-api.ap-south-1.amazonaws.com
```

### 4. Start the Frontend

```bash
npm run dev
```

The development server will provide a local URL, typically:

```text
http://localhost:5173
```

### 5. Install Backend Dependencies

Open a terminal in the backend directory:

```bash
cd backend
python -m venv venv
```

Activate the environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

The deployed backend uses AWS Lambda packaging. For local development, follow the startup instructions and configuration in `backend/app.py`.

---

## Environment Variables

The backend Lambda uses the following configuration:

| Variable | Purpose |
|---|---|
| S3_BUCKET | S3 bucket name |
| IMAGES_TABLE | DynamoDB image table |
| EVENTS_TABLE | DynamoDB event table |

Example configuration:

```env
S3_BUCKET=eventvision-originals
IMAGES_TABLE=EventVisionImages
EVENTS_TABLE=EventVisionEvents
```

The frontend uses:

```env
VITE_API_URL=https://16xl4h8p3e.execute-api.ap-south-1.amazonaws.com
```

**Security:** Never commit actual AWS credentials, secret keys, or production environment files to GitHub. Use IAM roles for deployed Lambda functions and secure local AWS credential configuration.

---

## Deployment

### Frontend Deployment

The React frontend is deployed using Vercel.

General deployment process:

1. Connect the GitHub repository to Vercel.
2. Configure the frontend build command.
3. Set the environment variable `VITE_API_URL`.
4. Deploy the application.

Build command:

```bash
npm run build
```

### Backend Deployment

The backend is deployed using:

- AWS Lambda
- Amazon API Gateway
- Amazon S3
- Amazon DynamoDB
- Amazon Rekognition

The Flask application is packaged for Lambda using the configured serverless adapter.

### Image Processing Deployment

The `EV-ImageProcessor` Lambda is configured with an S3 event notification for uploaded images.

---

## Security

CampusLens uses several AWS security mechanisms:

- Private S3 bucket for image storage.
- S3 Block Public Access enabled.
- Server-side encryption using SSE-S3.
- Presigned URLs for temporary upload access.
- IAM execution roles for AWS service permissions.
- API Gateway as the backend entry point.
- Environment-based application configuration.

Further security improvements can include user authentication, role-based access control, upload validation, and stricter API authorization.

---

## Current Implementation and Future Enhancements

### Implemented

- React-based frontend.
- Flask backend.
- AWS API Gateway integration.
- AWS Lambda backend.
- Private S3 image storage.
- Presigned URL image uploads.
- S3-triggered image processing.
- Pillow image optimization.
- Thumbnail generation.
- Amazon Rekognition label detection.
- DynamoDB image and event metadata.
- Vercel frontend deployment.
- CloudWatch Lambda logging.
- IAM execution roles.

### Planned Enhancements – UC15

The next architectural phase focuses on building a decoupled and scalable image-processing microservice.

Proposed processing workflow:

```text
Amazon S3
    |
    v
Amazon SQS
    |
    +----> Dead-Letter Queue
    |
    v
ECS Fargate Workers
    |
    +----> Amazon ECR
    |
    +----> Pillow Image Processing
    |
    +----> Amazon Rekognition
    |
    v
Processed Images in S3
    |
    v
Amazon DynamoDB
```

Additional planned capabilities:

- SQS-based asynchronous processing.
- Dead-letter queue for failed jobs.
- ECS Fargate worker deployment.
- Amazon ECR image registry.
- Queue-depth-based ECS auto scaling.
- CloudWatch metrics and alarms.
- Terraform infrastructure provisioning.
- Automated worker deployment pipeline.

These upgrades will help CampusLens handle increasing image-processing workloads through a decoupled architecture.

---

## Future Scope

Potential future improvements include:

- User authentication and authorization.
- Semantic image search using embeddings.
- Face-based photo discovery with appropriate privacy controls.
- Multipart uploads for large files.
- Pagination for large image collections.
- Real-time processing status updates.
- Advanced event analytics.
- Queue-based processing with automatic scaling.
- Infrastructure automation using Terraform.

---

## Learning Outcomes

This project demonstrates practical implementation of:

- Full-stack web application development.
- REST API integration.
- Serverless computing.
- Cloud object storage.
- Event-driven architecture.
- AI-powered image analysis.
- NoSQL database management.
- IAM permissions and cloud security.
- Cloud deployment and monitoring.
- Scalable microservice architecture concepts.

---

## Author

**CampusLens – AI-Powered Event Photo Management Platform**

Developed as a cloud computing and software engineering project.

---

## License

Add an appropriate license before distributing or reusing this project publicly.
