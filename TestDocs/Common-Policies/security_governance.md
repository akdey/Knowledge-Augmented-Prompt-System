# Enterprise AI Governance Policy
## Security & Compliance Standards

### 1. Data Privacy
- No PII (Personally Identifiable Information) shall be stored in vector embeddings.
- All documents must be scrubbed for sensitive keys, passwords, or tokens before indexing.

### 2. Authentication
- All external API calls must be signed and authenticated using HMAC-SHA256 headers.
- Internal services must use mTLS for communication.

### 3. Code Generation Rules
When generating code from AI:
- **Never** use hardcoded secrets.
- **Always** include error handling for network timeouts.
- **Prefer** asynchronous patterns for I/O bound operations.

### 4. Audit Logging
Every LLM call must be logged with:
- Timestamp
- User ID
- Project Context
- Token Usage (Burn Rate tracking)
