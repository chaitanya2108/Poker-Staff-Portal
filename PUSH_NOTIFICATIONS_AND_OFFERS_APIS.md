# Push Notifications & Promotional Offers API Documentation

This document outlines the API endpoints for Push Notifications and Promotional Offers management.

---

## Table of Contents
1. [Push Notifications APIs](#push-notifications-apis)
2. [Promotional Offers APIs](#promotional-offers-apis)
3. [Authorization](#authorization)
4. [Data Formats](#data-formats)

---

## Push Notifications APIs

### Base Path
All push notification endpoints are prefixed with `/admin/notifications`

### Authorization
**Required Roles**: `SUPER_ADMIN`, `ADMIN`, `MANAGER`

---

#### `GET /admin/notifications`
List all push notifications with optional filtering.

**Authorization**: `SUPER_ADMIN`, `ADMIN`, `MANAGER`

**Query Parameters:**
- `status` (optional): Filter by status (`pending`, `sending`, `sent`, `failed`, `cancelled`)
- `sent_by` (optional): Filter by sender user ID
- `from` (optional): Start date (ISO8601)
- `to` (optional): End date (ISO8601)
- `limit` (optional): Number of results (default: 50)
- `offset` (optional): Pagination offset (default: 0)

**Response (200):**
```json
[
  {
    "id": "uuid",
    "title": "string",
    "message": "string",
    "mediaUrl": "string | null",
    "audienceType": "all" | "new_players" | "verified_players" | "vip_players" | "specific",
    "targetUserIds": ["uuid"] | null,
    "totalRecipients": 0,
    "deliveredCount": 0,
    "failedCount": 0,
    "openedCount": 0,
    "status": "pending" | "sending" | "sent" | "failed" | "cancelled",
    "sentBy": {
      "id": "uuid",
      "email": "string",
      "fullName": "string"
    },
    "scheduledAt": "ISO8601 | null",
    "sentAt": "ISO8601 | null",
    "createdAt": "ISO8601",
    "updatedAt": "ISO8601"
  }
]
```

---

#### `GET /admin/notifications/:id`
Get a specific push notification by ID.

**Authorization**: `SUPER_ADMIN`, `ADMIN`, `MANAGER`

**Response (200):**
```json
{
  "id": "uuid",
  "title": "string",
  "message": "string",
  "mediaUrl": "string | null",
  "audienceType": "all" | "new_players" | "verified_players" | "vip_players" | "specific",
  "targetUserIds": ["uuid"] | null,
  "totalRecipients": 0,
  "deliveredCount": 0,
  "failedCount": 0,
  "openedCount": 0,
  "status": "pending" | "sending" | "sent" | "failed" | "cancelled",
  "sentBy": {
    "id": "uuid",
    "email": "string",
    "fullName": "string"
  },
  "scheduledAt": "ISO8601 | null",
  "sentAt": "ISO8601 | null",
  "createdAt": "ISO8601",
  "updatedAt": "ISO8601"
}
```

**Response (404):**
```json
{
  "statusCode": 404,
  "message": "Notification not found"
}
```

---

#### `POST /admin/notifications`
Send a new push notification.

**Authorization**: `SUPER_ADMIN`, `ADMIN`, `MANAGER`

**Request Body:**
```json
{
  "title": "string", // Required, max 255 characters
  "message": "string", // Required
  "mediaUrl": "string | null", // Optional image/video URL
  "audienceType": "all" | "new_players" | "verified_players" | "vip_players" | "specific", // Required
  "targetUserIds": ["uuid"] | null, // Required if audienceType is 'specific'
  "scheduledAt": "ISO8601 | null" // Optional: schedule for future delivery
}
```

**Response (201):**
```json
{
  "id": "uuid",
  "title": "string",
  "message": "string",
  "mediaUrl": "string | null",
  "audienceType": "string",
  "targetUserIds": ["uuid"] | null,
  "totalRecipients": 0,
  "deliveredCount": 0,
  "failedCount": 0,
  "openedCount": 0,
  "status": "pending" | "sending",
  "sentBy": {
    "id": "uuid",
    "email": "string",
    "fullName": "string"
  },
  "scheduledAt": "ISO8601 | null",
  "sentAt": "ISO8601 | null",
  "createdAt": "ISO8601",
  "updatedAt": "ISO8601"
}
```

**Response (400):**
```json
{
  "statusCode": 400,
  "message": ["title should not be empty", "message should not be empty", "targetUserIds is required when audienceType is 'specific'"]
}
```

**Notes:**
- If `scheduledAt` is provided and in the future, notification status will be `pending` and sent at scheduled time
- If `scheduledAt` is null or in the past, notification will be sent immediately (status `sending`)
- Backend should calculate `totalRecipients` based on `audienceType`:
  - `all`: Count all active players
  - `new_players`: Count players registered in last 30 days
  - `verified_players`: Count players with `kyc_status = 'verified'`
  - `vip_players`: Count players with VIP status (if applicable)
  - `specific`: Count of `targetUserIds` array

---

#### `DELETE /admin/notifications/:id`
Delete a push notification (only if status is `pending` or `failed`).

**Authorization**: `SUPER_ADMIN`, `ADMIN`, `MANAGER`

**Response (200):**
```json
{
  "success": true,
  "message": "Notification deleted successfully"
}
```

**Response (400):**
```json
{
  "statusCode": 400,
  "message": "Cannot delete notification with status 'sent' or 'sending'"
}
```

**Response (404):**
```json
{
  "statusCode": 404,
  "message": "Notification not found"
}
```

---

#### `GET /admin/notifications/stats`
Get push notification statistics.

**Authorization**: `SUPER_ADMIN`, `ADMIN`, `MANAGER`

**Query Parameters:**
- `from` (optional): Start date (ISO8601)
- `to` (optional): End date (ISO8601)

**Response (200):**
```json
{
  "totalSent": 0,
  "totalRecipients": 0,
  "totalDelivered": 0,
  "totalFailed": 0,
  "totalOpened": 0,
  "deliveryRate": "0.00", // Percentage as string
  "openRate": "0.00", // Percentage as string
  "availablePlayers": 0 // Total active players available for notifications
}
```

---

## Promotional Offers APIs

### Base Path
All promotional offer endpoints are prefixed with `/admin/offers`

### Authorization
**Required Roles**: `SUPER_ADMIN`, `ADMIN`, `MANAGER`

---

#### `GET /admin/offers`
List all promotional offers with optional filtering.

**Authorization**: `SUPER_ADMIN`, `ADMIN`, `MANAGER`

**Query Parameters:**
- `status` (optional): Filter by status (`active`, `inactive`, `expired`, `draft`)
- `audience` (optional): Filter by audience (`all`, `new_players`, `verified_players`, `vip_players`, `specific`)
- `offer_type` (optional): Filter by offer type (`banner`, `popup`, `notification`, `video`)
- `limit` (optional): Number of results (default: 50)
- `offset` (optional): Pagination offset (default: 0)

**Response (200):**
```json
[
  {
    "id": "uuid",
    "title": "string",
    "description": "string | null",
    "offerType": "banner" | "popup" | "notification" | "video",
    "mediaUrl": "string | null",
    "thumbnailUrl": "string | null",
    "audience": "all" | "new_players" | "verified_players" | "vip_players" | "specific",
    "targetUserIds": ["uuid"] | null,
    "priority": 10,
    "displayOrder": 0,
    "validFrom": "ISO8601 | null",
    "validUntil": "ISO8601 | null",
    "status": "active" | "inactive" | "expired" | "draft",
    "viewsCount": 0,
    "clicksCount": 0,
    "actionUrl": "string | null",
    "actionType": "string | null",
    "actionMetadata": {} | null,
    "createdBy": {
      "id": "uuid",
      "email": "string",
      "fullName": "string"
    },
    "createdAt": "ISO8601",
    "updatedAt": "ISO8601"
  }
]
```

---

#### `GET /admin/offers/:id`
Get a specific promotional offer by ID.

**Authorization**: `SUPER_ADMIN`, `ADMIN`, `MANAGER`

**Response (200):**
```json
{
  "id": "uuid",
  "title": "string",
  "description": "string | null",
  "offerType": "banner" | "popup" | "notification" | "video",
  "mediaUrl": "string | null",
  "thumbnailUrl": "string | null",
  "audience": "all" | "new_players" | "verified_players" | "vip_players" | "specific",
  "targetUserIds": ["uuid"] | null,
  "priority": 10,
  "displayOrder": 0,
  "validFrom": "ISO8601 | null",
  "validUntil": "ISO8601 | null",
  "status": "active" | "inactive" | "expired" | "draft",
  "viewsCount": 0,
  "clicksCount": 0,
  "actionUrl": "string | null",
  "actionType": "string | null",
  "actionMetadata": {} | null,
  "createdBy": {
    "id": "uuid",
    "email": "string",
    "fullName": "string"
  },
  "createdAt": "ISO8601",
  "updatedAt": "ISO8601"
}
```

**Response (404):**
```json
{
  "statusCode": 404,
  "message": "Offer not found"
}
```

---

#### `POST /admin/offers`
Create a new promotional offer.

**Authorization**: `SUPER_ADMIN`, `ADMIN`, `MANAGER`

**Request Body:**
```json
{
  "title": "string", // Required, max 255 characters
  "description": "string | null", // Optional
  "offerType": "banner" | "popup" | "notification" | "video", // Required
  "mediaUrl": "string | null", // Optional: image or video URL
  "thumbnailUrl": "string | null", // Optional: thumbnail for video offers
  "audience": "all" | "new_players" | "verified_players" | "vip_players" | "specific", // Required
  "targetUserIds": ["uuid"] | null, // Required if audience is 'specific'
  "priority": 10, // Optional, default: 10, range: 1-100
  "displayOrder": 0, // Optional, default: 0
  "validFrom": "ISO8601 | null", // Optional: start date
  "validUntil": "ISO8601 | null", // Optional: end date
  "status": "active" | "inactive" | "draft", // Optional, default: "draft"
  "actionUrl": "string | null", // Optional: URL to redirect when clicked
  "actionType": "string | null", // Optional: 'tournament', 'deposit', 'table', 'external', etc.
  "actionMetadata": {} | null // Optional: additional action data
}
```

**Response (201):**
```json
{
  "id": "uuid",
  "title": "string",
  "description": "string | null",
  "offerType": "string",
  "mediaUrl": "string | null",
  "thumbnailUrl": "string | null",
  "audience": "string",
  "targetUserIds": ["uuid"] | null,
  "priority": 10,
  "displayOrder": 0,
  "validFrom": "ISO8601 | null",
  "validUntil": "ISO8601 | null",
  "status": "draft" | "active" | "inactive",
  "viewsCount": 0,
  "clicksCount": 0,
  "actionUrl": "string | null",
  "actionType": "string | null",
  "actionMetadata": {} | null,
  "createdBy": {
    "id": "uuid",
    "email": "string",
    "fullName": "string"
  },
  "createdAt": "ISO8601",
  "updatedAt": "ISO8601"
}
```

**Response (400):**
```json
{
  "statusCode": 400,
  "message": ["title should not be empty", "offerType must be one of: banner, popup, notification, video", "targetUserIds is required when audience is 'specific'"]
}
```

---

#### `PUT /admin/offers/:id`
Update an existing promotional offer.

**Authorization**: `SUPER_ADMIN`, `ADMIN`, `MANAGER`

**Request Body:** (All fields optional)
```json
{
  "title": "string",
  "description": "string | null",
  "offerType": "banner" | "popup" | "notification" | "video",
  "mediaUrl": "string | null",
  "thumbnailUrl": "string | null",
  "audience": "all" | "new_players" | "verified_players" | "vip_players" | "specific",
  "targetUserIds": ["uuid"] | null,
  "priority": 10,
  "displayOrder": 0,
  "validFrom": "ISO8601 | null",
  "validUntil": "ISO8601 | null",
  "status": "active" | "inactive" | "expired" | "draft",
  "actionUrl": "string | null",
  "actionType": "string | null",
  "actionMetadata": {} | null
}
```

**Response (200):**
```json
{
  "id": "uuid",
  "title": "string",
  "description": "string | null",
  "offerType": "string",
  "mediaUrl": "string | null",
  "thumbnailUrl": "string | null",
  "audience": "string",
  "targetUserIds": ["uuid"] | null,
  "priority": 10,
  "displayOrder": 0,
  "validFrom": "ISO8601 | null",
  "validUntil": "ISO8601 | null",
  "status": "string",
  "viewsCount": 0,
  "clicksCount": 0,
  "actionUrl": "string | null",
  "actionType": "string | null",
  "actionMetadata": {} | null,
  "createdBy": {
    "id": "uuid",
    "email": "string",
    "fullName": "string"
  },
  "createdAt": "ISO8601",
  "updatedAt": "ISO8601"
}
```

**Response (404):**
```json
{
  "statusCode": 404,
  "message": "Offer not found"
}
```

---

#### `PUT /admin/offers/:id/status`
Update offer status (activate/deactivate).

**Authorization**: `SUPER_ADMIN`, `ADMIN`, `MANAGER`

**Request Body:**
```json
{
  "status": "active" | "inactive"
}
```

**Response (200):**
```json
{
  "id": "uuid",
  "status": "active" | "inactive",
  "updatedAt": "ISO8601"
}
```

**Response (400):**
```json
{
  "statusCode": 400,
  "message": "Cannot activate expired offer. Update validUntil date first."
}
```

**Response (404):**
```json
{
  "statusCode": 404,
  "message": "Offer not found"
}
```

---

#### `DELETE /admin/offers/:id`
Delete a promotional offer.

**Authorization**: `SUPER_ADMIN`, `ADMIN`, `MANAGER`

**Response (200):**
```json
{
  "success": true,
  "message": "Offer deleted successfully"
}
```

**Response (404):**
```json
{
  "statusCode": 404,
  "message": "Offer not found"
}
```

---

#### `POST /admin/offers/:id/upload-media`
Upload media file for an offer (image or video).

**Authorization**: `SUPER_ADMIN`, `ADMIN`, `MANAGER`

**Request:** `multipart/form-data`
- `file`: File (image or video)
- `type`: `"image"` or `"video"` (optional, auto-detected if not provided)

**Response (200):**
```json
{
  "mediaUrl": "string",
  "thumbnailUrl": "string | null", // Only for video files
  "message": "Media uploaded successfully"
}
```

**Response (400):**
```json
{
  "statusCode": 400,
  "message": "Invalid file type. Only images and videos are allowed."
}
```

---

## Authorization

### Push Notifications
- **List/Get/Stats**: `SUPER_ADMIN`, `ADMIN`, `MANAGER`
- **Send/Delete**: `SUPER_ADMIN`, `ADMIN`, `MANAGER`

### Promotional Offers
- **List/Get**: `SUPER_ADMIN`, `ADMIN`, `MANAGER`
- **Create/Update/Delete**: `SUPER_ADMIN`, `ADMIN`, `MANAGER`

---

## Data Formats

### Audience Types

**Push Notifications:**
- `all`: All active players
- `new_players`: Players registered in last 30 days
- `verified_players`: Players with `kyc_status = 'verified'`
- `vip_players`: Players with VIP status (if applicable)
- `specific`: Specific players listed in `targetUserIds`

**Promotional Offers:**
- Same as push notifications

### Offer Types
- `banner`: Banner advertisement (displayed at top/bottom of screen)
- `popup`: Popup modal (shown on page load)
- `notification`: In-app notification
- `video`: Video advertisement

### Status Values

**Push Notifications:**
- `pending`: Scheduled for future delivery
- `sending`: Currently being sent
- `sent`: Successfully sent to all recipients
- `failed`: Failed to send
- `cancelled`: Cancelled before sending

**Promotional Offers:**
- `active`: Currently active and visible to players
- `inactive`: Manually deactivated
- `expired`: Past `validUntil` date
- `draft`: Not yet published

### Priority System
- Priority range: 1-100 (higher = shown first)
- Within same priority, `displayOrder` determines order
- Active offers with higher priority are displayed first

---

## Implementation Notes

1. **Push Notification Delivery:**
   - Backend should integrate with push notification service (FCM, APNS, etc.)
   - Update `deliveredCount` and `failedCount` as notifications are delivered
   - Track `openedCount` when players open notifications

2. **Offer Expiration:**
   - Backend should automatically update status to `expired` when `validUntil` date passes
   - Run a scheduled job to check and update expired offers

3. **Media Upload:**
   - Store media files in cloud storage (S3, Cloudinary, etc.)
   - Generate thumbnails for video files
   - Return public URLs for `mediaUrl` and `thumbnailUrl`

4. **Audience Calculation:**
   - Calculate target audience count when creating notification/offer
   - Cache audience counts for performance

5. **Tracking:**
   - Track `viewsCount` when offer is displayed to player
   - Track `clicksCount` when player clicks on offer
   - Update these counts via separate tracking endpoints (not included in this doc)

6. **Audit Logs:**
   - Create audit log entries for all create/update/delete operations
   - Include notification/offer details in audit logs

---

## Error Handling

All endpoints follow the standard error response format:

```json
{
  "statusCode": number,
  "message": "string" | ["string"],
  "error": "string" // Optional
}
```

### Common Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (invalid/missing token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Internal Server Error

---

## Example Usage

### Send Push Notification to All Players
```bash
POST /admin/notifications
{
  "title": "Welcome Bonus Available!",
  "message": "Get 100% bonus on your first deposit up to ₹10,000",
  "audienceType": "all",
  "mediaUrl": "https://example.com/bonus-image.jpg"
}
```

### Create Banner Offer
```bash
POST /admin/offers
{
  "title": "Weekend Tournament",
  "description": "Join our special tournament this weekend",
  "offerType": "banner",
  "audience": "all",
  "priority": 20,
  "status": "active",
  "validFrom": "2024-01-20T00:00:00Z",
  "validUntil": "2024-01-22T23:59:59Z",
  "actionType": "tournament",
  "actionMetadata": {
    "tournamentId": "uuid"
  }
}
```

---

## Version History

- **v1.0** (2024-01-XX): Initial API documentation for Push Notifications and Promotional Offers

