# 📡 API Documentation

Base URL: `http://localhost:8000` (development)

## Authentication

Currently using simple user_id in requests. JWT authentication coming soon.

## Endpoints

### Bounties

#### Get All Bounties
```http
GET /bounties
```

**Response**
```json
[
  {
    "id": "uuid",
    "title": "PoS crashes with 100% discount",
    "description": "Al aplicar un descuento del 100%...",
    "how_to_reproduce": "1. Abre PoS\n2. ...",
    "priority": "high",
    "status": "available",
    "tags": ["pos", "frontend", "urgent"],
    "created_by": {
      "id": "uuid",
      "name": "Maria Dev",
      "gitlab_username": "maria.dev"
    },
    "assigned_to": null,
    "created_at": "2024-01-15T10:30:00Z",
    "updated_at": "2024-01-15T10:30:00Z",
    "estimated_time": null,
    "actual_time": null,
    "gitlab_issue_url": "https://gitlab.com/...",
    "gitlab_issue_id": 123,
    "attachments": []
  }
]
```

#### Get Bounty by ID
```http
GET /bounties/{bounty_id}
```

#### Create Bounty
```http
POST /bounties
Content-Type: multipart/form-data
```

**Form Data**
- `title` (required): string
- `description` (required): string
- `how_to_reproduce` (optional): string
- `priority` (required): "low" | "medium" | "high" | "critical"
- `tags` (optional): JSON array string
- `created_by_id` (required): string
- `gitlab_issue_url` (optional): string
- `gitlab_issue_id` (optional): number
- `attachments` (optional): File[]

**Response**: Bounty object

#### Update Bounty
```http
PATCH /bounties/{bounty_id}
Content-Type: application/json
```

**Body**
```json
{
  "status": "completed",
  "actual_time": 120
}
```

#### Delete Bounty
```http
DELETE /bounties/{bounty_id}
```

#### Take Bounty
```http
POST /bounties/{bounty_id}/take
Content-Type: application/json
```

**Body**
```json
{
  "estimated_time": 120,
  "note": "Creo que es un tema de validación..."
}
```

**Form Data**
- `user_id`: string

#### Abandon Bounty
```http
POST /bounties/{bounty_id}/abandon
```

**Response**: Updated bounty

#### Pause Bounty
```http
POST /bounties/{bounty_id}/pause
```

#### Resume Bounty
```http
POST /bounties/{bounty_id}/resume
```

### Solutions

#### Submit Solution
```http
POST /bounties/{bounty_id}/solutions
Content-Type: multipart/form-data
```

**Form Data**
- `hunter_id` (required): string
- `explanation` (required): string
- `merge_request_url` (optional): string
- `tested_and_working` (required): boolean
- `attachments` (optional): File[]

**Response**
```json
{
  "id": "uuid",
  "bounty_id": "uuid",
  "hunter_id": "uuid",
  "explanation": "Agregué validación en el frontend...",
  "merge_request_url": "https://gitlab.com/.../merge_requests/456",
  "tested_and_working": true,
  "submitted_at": "2024-01-15T12:30:00Z",
  "attachments": []
}
```

#### Get Solutions for Bounty
```http
GET /bounties/{bounty_id}/solutions
```

**Response**: Array of Solution objects

#### Review Solution
```http
POST /bounties/{bounty_id}/solutions/{solution_id}/review
Content-Type: application/json
```

**Body**
```json
{
  "status": "approved",
  "feedback": "Excelente trabajo, funciona perfectamente"
}
```

**Form Data**
- `reviewer_id`: string

Status values:
- `"approved"` - Solución aprobada
- `"needs_adjustments"` - Necesita ajustes
- `"rejected"` - Rechazada

### GitLab Integration

#### Import Issue from GitLab
```http
POST /gitlab/import-issue
Content-Type: application/json
```

**Body**
```json
{
  "issue_url": "https://gitlab.com/group/project/-/issues/123"
}
```

**Response**
```json
{
  "title": "Bug en PoS",
  "description": "Al aplicar descuento...",
  "tags": ["bug", "frontend"],
  "priority": "high",
  "gitlabIssueId": 123,
  "gitlabIssueUrl": "https://gitlab.com/..."
}
```

#### Validate GitLab Token
```http
POST /gitlab/validate-token
Content-Type: application/json
```

**Body**
```json
{
  "token": "glpat-xxxxxxxxxxxxxxxxxxxx"
}
```

**Response**
```json
{
  "valid": true
}
```

### WebSocket

#### Connect
```
ws://localhost:8000/ws
```

**Messages Received**

New Bounty:
```json
{
  "type": "new_bounty",
  "title": "PoS crashes with discount"
}
```

Bounty Taken:
```json
{
  "type": "bounty_taken",
  "title": "PoS crashes with discount",
  "hunterName": "pedro.dev"
}
```

Solution Submitted:
```json
{
  "type": "solution_submitted",
  "title": "PoS crashes with discount",
  "hunterName": "pedro.dev"
}
```

Solution Reviewed:
```json
{
  "type": "solution_reviewed",
  "approved": true,
  "feedback": "Excelente trabajo"
}
```

## Error Responses

All endpoints return errors in this format:

```json
{
  "detail": "Error message here"
}
```

**Status Codes**
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `404` - Not Found
- `422` - Validation Error
- `500` - Internal Server Error

## Rate Limiting

In production:
- 10 requests per second per IP
- Burst of 20 requests allowed

## File Uploads

**Limits**
- Max file size: 10MB
- Allowed types: images (png, jpg, gif), videos (mp4, webm)
- Max 10 files per bounty/solution

**Storage**
- Files stored in `/uploads` directory
- Accessible at `/uploads/{filename}`
- In production: Use CDN (S3/CloudFront)

## Pagination

For large lists (coming soon):

```http
GET /bounties?page=1&limit=20
```

**Response**
```json
{
  "items": [...],
  "total": 150,
  "page": 1,
  "pages": 8
}
```

## Filtering

Filter bounties (coming soon):

```http
GET /bounties?status=available&priority=high&tags=frontend,pos
```

## Sorting

Sort results (coming soon):

```http
GET /bounties?sort_by=created_at&order=desc
```

## Interactive API Docs

Visit `http://localhost:8000/docs` for interactive Swagger UI documentation.

Or `http://localhost:8000/redoc` for ReDoc documentation.
