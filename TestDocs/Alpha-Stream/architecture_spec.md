# Alpha-Stream: Technical Architecture
## System Design Spec

### 1. Data Layer
The system uses **Apache Kafka** as the primary message broker. Data is partitioned by `sensor_id` to ensure ordered processing.

### 2. Processing Layer
We use **FastAPI** for the ingestion gateway and **Celery** for background processing and enrichment.
- Ingestion Gateway: Stateless workers scaled horizontally.
- Enrichment Engine: Processes data against master data sets in Redis.

### 3. Storage
- Hot Data: Stored in **Redis** for 24 hours.
- Cold Data: Archived to **Parquet** files on S3 for long-term analytics.

### 4. Integration
All API endpoints must follow RESTful principles and use OAuth2 for authentication.
