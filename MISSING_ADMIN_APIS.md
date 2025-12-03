# Missing Admin Portal APIs Documentation

This document lists all APIs that are **missing** from the backend implementation but are either:
1. Documented in `ADMIN_API_DOCUMENTATION.md` but not found in the backend
2. Required by the frontend but not documented

---

## Summary

**Total Missing APIs: 2 Categories**

1. **Push Notifications APIs** - 5 endpoints (Not in ADMIN_API_DOCUMENTATION.md)
2. **Promotional Offers APIs** - 7 endpoints (Not in ADMIN_API_DOCUMENTATION.md)

**Note**: All other APIs from `ADMIN_API_DOCUMENTATION.md` appear to be implemented in the frontend. The missing APIs are the Push Notifications and Promotional Offers features that were added separately.

---

## 1. Push Notifications APIs

### Base Path
All push notification endpoints are prefixed with `/admin/notifications`

### Authorization
**Required Roles**: `SUPER_ADMIN`, `ADMIN`, `MANAGER`

---

#### 1.1 List Push Notifications
**GET** `/admin/notifications`

**Authorization**: `SUPER_ADMIN`, `ADMIN`, `MANAGER`

**Query Parameters**:
- `status` (optional): Filter by status (enum: `pending`, `sending`, `sent`, `failed`, `cancelled`)
- `sent_by` (optional): Filter by sender user ID (UUID)
- `from` (optional): Start date (string, ISO8601 format: `YYYY-MM-DDTHH:mm:ss.sssZ`)
- `to` (optional): End date (string, ISO8601 format: `YYYY-MM-DDTHH:mm:ss.sssZ`)
- `limit` (optional): Number of results (number, default: 50)
- `offset` (optional): Pagination offset (number, default: 0)

**Response**: `200 OK`
```json
[
  {
    "id": "uuid",
    "title": "Welcome Bonus Available!",
    "message": "Get 100% bonus on your first deposit up to ₹10,000",
    "mediaUrl": "https://example.com/bonus-image.jpg",
    "audienceType": "all",
    "targetUserIds": null,
    "totalRecipients": 150,
    "deliveredCount": 145,
    "failedCount": 5,
    "openedCount": 120,
    "status": "sent",
    "sentBy": {
      "id": "uuid",
      "email": "admin@example.com",
      "fullName": "Admin User"
    },
    "scheduledAt": null,
    "sentAt": "2024-01-01T10:00:00.000Z",
    "createdAt": "2024-01-01T09:55:00.000Z",
    "updatedAt": "2024-01-01T10:05:00.000Z"
  }
]
```

**Error Responses**:
- `401 Unauthorized` - Invalid or missing token
- `403 Forbidden` - Insufficient permissions

**Notes**:
- `audienceType` can be: `all`, `new_players`, `verified_players`, `vip_players`, `specific`
- If `audienceType` is `specific`, `targetUserIds` must contain an array of user UUIDs
- `totalRecipients` is calculated by the backend based on `audienceType`
- `mediaUrl` is optional and can be an image or video URL

---

#### 1.2 Get Push Notification by ID
**GET** `/admin/notifications/:id`

**Authorization**: `SUPER_ADMIN`, `ADMIN`, `MANAGER`

**Path Parameters**:
- `id` (required): Notification ID (UUID)

**Response**: `200 OK`
```json
{
  "id": "uuid",
  "title": "Welcome Bonus Available!",
  "message": "Get 100% bonus on your first deposit up to ₹10,000",
  "mediaUrl": "https://example.com/bonus-image.jpg",
  "audienceType": "all",
  "targetUserIds": null,
  "totalRecipients": 150,
  "deliveredCount": 145,
  "failedCount": 5,
  "openedCount": 120,
  "status": "sent",
  "sentBy": {
    "id": "uuid",
    "email": "admin@example.com",
    "fullName": "Admin User"
  },
  "scheduledAt": null,
  "sentAt": "2024-01-01T10:00:00.000Z",
  "createdAt": "2024-01-01T09:55:00.000Z",
  "updatedAt": "2024-01-01T10:05:00.000Z"
}
```

**Error Responses**:
- `401 Unauthorized`
- `403 Forbidden`
- `404 Not Found` - Notification not found

---

#### 1.3 Send Push Notification
**POST** `/admin/notifications`

**Authorization**: `SUPER_ADMIN`, `ADMIN`, `MANAGER`

**Request Body**:
```json
{
  "title": "Welcome Bonus Available!",
  "message": "Get 100% bonus on your first deposit up to ₹10,000",
  "mediaUrl": "https://example.com/bonus-image.jpg",
  "audienceType": "all",
  "targetUserIds": null,
  "scheduledAt": null
}
```

**Field Descriptions**:
- `title` (required, string, max 255 characters): Notification title
- `message` (required, string): Notification message content
- `mediaUrl` (optional, string): URL to image or video
- `audienceType` (required, enum): `all`, `new_players`, `verified_players`, `vip_players`, `specific`
- `targetUserIds` (required if `audienceType` is `specific`, array of UUIDs): Specific user IDs to target
- `scheduledAt` (optional, ISO8601 string): Schedule for future delivery. If null or in past, sends immediately

**Response**: `201 Created`
```json
{
  "id": "uuid",
  "title": "Welcome Bonus Available!",
  "message": "Get 100% bonus on your first deposit up to ₹10,000",
  "mediaUrl": "https://example.com/bonus-image.jpg",
  "audienceType": "all",
  "targetUserIds": null,
  "totalRecipients": 150,
  "deliveredCount": 0,
  "failedCount": 0,
  "openedCount": 0,
  "status": "sending",
  "sentBy": {
    "id": "uuid",
    "email": "admin@example.com",
    "fullName": "Admin User"
  },
  "scheduledAt": null,
  "sentAt": null,
  "createdAt": "2024-01-01T10:00:00.000Z",
  "updatedAt": "2024-01-01T10:00:00.000Z"
}
```

**Error Responses**:
- `400 Bad Request` - Validation errors:
  ```json
  {
    "statusCode": 400,
    "message": [
      "title should not be empty",
      "message should not be empty",
      "targetUserIds is required when audienceType is 'specific'"
    ]
  }
  ```
- `401 Unauthorized`
- `403 Forbidden`

**Implementation Notes**:
- Backend should calculate `totalRecipients` based on `audienceType`:
  - `all`: Count all active players (`isActive = true` and `role = 'PLAYER'`)
  - `new_players`: Count players registered in last 30 days
  - `verified_players`: Count players with `kyc_status = 'verified'`
  - `vip_players`: Count players with VIP status (if applicable)
  - `specific`: Count of `targetUserIds` array length
- If `scheduledAt` is provided and in the future, status should be `pending`
- If `scheduledAt` is null or in the past, status should be `sending` and notification should be sent immediately
- Backend should integrate with push notification service (FCM, APNS, etc.)
- Update `deliveredCount` and `failedCount` as notifications are delivered
- Track `openedCount` when players open notifications

---

#### 1.4 Delete Push Notification
**DELETE** `/admin/notifications/:id`

**Authorization**: `SUPER_ADMIN`, `ADMIN`, `MANAGER`

**Path Parameters**:
- `id` (required): Notification ID (UUID)

**Response**: `200 OK`
```json
{
  "success": true,
  "message": "Notification deleted successfully"
}
```

**Error Responses**:
- `400 Bad Request` - Cannot delete notification with status 'sent' or 'sending':
  ```json
  {
    "statusCode": 400,
    "message": "Cannot delete notification with status 'sent' or 'sending'"
  }
  ```
- `401 Unauthorized`
- `403 Forbidden`
- `404 Not Found` - Notification not found

**Business Rules**:
- Only notifications with status `pending` or `failed` can be deleted
- Notifications with status `sent` or `sending` cannot be deleted (for audit purposes)

---

#### 1.5 Get Notification Statistics
**GET** `/admin/notifications/stats`

**Authorization**: `SUPER_ADMIN`, `ADMIN`, `MANAGER`

**Query Parameters**:
- `from` (optional): Start date (string, ISO8601 format: `YYYY-MM-DDTHH:mm:ss.sssZ`)
- `to` (optional): End date (string, ISO8601 format: `YYYY-MM-DDTHH:mm:ss.sssZ`)

**Response**: `200 OK`
```json
{
  "totalSent": 25,
  "totalRecipients": 3750,
  "totalDelivered": 3600,
  "totalFailed": 150,
  "totalOpened": 3000,
  "deliveryRate": "96.00",
  "openRate": "80.00",
  "availablePlayers": 150
}
```

**Field Descriptions**:
- `totalSent`: Total number of notifications sent
- `totalRecipients`: Total number of recipients across all notifications
- `totalDelivered`: Total number of successfully delivered notifications
- `totalFailed`: Total number of failed deliveries
- `totalOpened`: Total number of notifications opened by players
- `deliveryRate`: Percentage of successful deliveries (as string, e.g., "96.00")
- `openRate`: Percentage of delivered notifications that were opened (as string, e.g., "80.00")
- `availablePlayers`: Current count of active players available for notifications

**Error Responses**:
- `401 Unauthorized`
- `403 Forbidden`

**Calculation Notes**:
- `deliveryRate = (totalDelivered / totalRecipients) * 100`
- `openRate = (totalOpened / totalDelivered) * 100`
- If date range is provided, calculate stats only for notifications within that range
- If no date range, calculate stats for all time

---

## 2. Promotional Offers APIs

### Base Path
All promotional offer endpoints are prefixed with `/admin/offers`

### Authorization
**Required Roles**: `SUPER_ADMIN`, `ADMIN`, `MANAGER`

---

#### 2.1 List Promotional Offers
**GET** `/admin/offers`

**Authorization**: `SUPER_ADMIN`, `ADMIN`, `MANAGER`

**Query Parameters**:
- `status` (optional): Filter by status (enum: `active`, `inactive`, `expired`, `draft`)
- `audience` (optional): Filter by audience (enum: `all`, `new_players`, `verified_players`, `vip_players`, `specific`)
- `offer_type` (optional): Filter by offer type (enum: `banner`, `popup`, `notification`, `video`)
- `limit` (optional): Number of results (number, default: 50)
- `offset` (optional): Pagination offset (number, default: 0)

**Response**: `200 OK`
```json
[
  {
    "id": "uuid",
    "title": "Weekend Tournament",
    "description": "Join our special tournament this weekend",
    "offerType": "banner",
    "mediaUrl": "https://example.com/tournament-banner.jpg",
    "thumbnailUrl": null,
    "audience": "all",
    "targetUserIds": null,
    "priority": 20,
    "displayOrder": 0,
    "validFrom": "2024-01-20T00:00:00.000Z",
    "validUntil": "2024-01-22T23:59:59.000Z",
    "status": "active",
    "viewsCount": 500,
    "clicksCount": 75,
    "actionUrl": "/tournaments/weekend-special",
    "actionType": "tournament",
    "actionMetadata": {
      "tournamentId": "uuid"
    },
    "createdBy": {
      "id": "uuid",
      "email": "admin@example.com",
      "fullName": "Admin User"
    },
    "createdAt": "2024-01-19T10:00:00.000Z",
    "updatedAt": "2024-01-19T10:00:00.000Z"
  }
]
```

**Error Responses**:
- `401 Unauthorized`
- `403 Forbidden`

**Notes**:
- Results should be sorted by `priority` (descending), then by `displayOrder` (ascending)
- `status` can be: `active`, `inactive`, `expired`, `draft`
- `offerType` can be: `banner`, `popup`, `notification`, `video`
- `priority` range: 1-100 (higher = shown first)

---

#### 2.2 Get Promotional Offer by ID
**GET** `/admin/offers/:id`

**Authorization**: `SUPER_ADMIN`, `ADMIN`, `MANAGER`

**Path Parameters**:
- `id` (required): Offer ID (UUID)

**Response**: `200 OK`
```json
{
  "id": "uuid",
  "title": "Weekend Tournament",
  "description": "Join our special tournament this weekend",
  "offerType": "banner",
  "mediaUrl": "https://example.com/tournament-banner.jpg",
  "thumbnailUrl": null,
  "audience": "all",
  "targetUserIds": null,
  "priority": 20,
  "displayOrder": 0,
  "validFrom": "2024-01-20T00:00:00.000Z",
  "validUntil": "2024-01-22T23:59:59.000Z",
  "status": "active",
  "viewsCount": 500,
  "clicksCount": 75,
  "actionUrl": "/tournaments/weekend-special",
  "actionType": "tournament",
  "actionMetadata": {
    "tournamentId": "uuid"
  },
  "createdBy": {
    "id": "uuid",
    "email": "admin@example.com",
    "fullName": "Admin User"
  },
  "createdAt": "2024-01-19T10:00:00.000Z",
  "updatedAt": "2024-01-19T10:00:00.000Z"
}
```

**Error Responses**:
- `401 Unauthorized`
- `403 Forbidden`
- `404 Not Found` - Offer not found

---

#### 2.3 Create Promotional Offer
**POST** `/admin/offers`

**Authorization**: `SUPER_ADMIN`, `ADMIN`, `MANAGER`

**Request Body**:
```json
{
  "title": "Weekend Tournament",
  "description": "Join our special tournament this weekend",
  "offerType": "banner",
  "mediaUrl": "https://example.com/tournament-banner.jpg",
  "thumbnailUrl": null,
  "audience": "all",
  "targetUserIds": null,
  "priority": 20,
  "displayOrder": 0,
  "validFrom": "2024-01-20T00:00:00.000Z",
  "validUntil": "2024-01-22T23:59:59.000Z",
  "status": "active",
  "actionUrl": "/tournaments/weekend-special",
  "actionType": "tournament",
  "actionMetadata": {
    "tournamentId": "uuid"
  }
}
```

**Field Descriptions**:
- `title` (required, string, max 255 characters): Offer title
- `description` (optional, string): Offer description
- `offerType` (required, enum): `banner`, `popup`, `notification`, `video`
- `mediaUrl` (optional, string): URL to image or video
- `thumbnailUrl` (optional, string): Thumbnail URL for video offers
- `audience` (required, enum): `all`, `new_players`, `verified_players`, `vip_players`, `specific`
- `targetUserIds` (required if `audience` is `specific`, array of UUIDs): Specific user IDs to target
- `priority` (optional, number, default: 10, range: 1-100): Display priority (higher = shown first)
- `displayOrder` (optional, number, default: 0): Order within same priority
- `validFrom` (optional, ISO8601 string): Start date for offer validity
- `validUntil` (optional, ISO8601 string): End date for offer validity
- `status` (optional, enum, default: `draft`): `active`, `inactive`, `draft`
- `actionUrl` (optional, string): URL to redirect when offer is clicked
- `actionType` (optional, string): Type of action (`tournament`, `deposit`, `table`, `external`, etc.)
- `actionMetadata` (optional, object): Additional action data (e.g., `{ "tournamentId": "uuid" }`)

**Response**: `201 Created`
```json
{
  "id": "uuid",
  "title": "Weekend Tournament",
  "description": "Join our special tournament this weekend",
  "offerType": "banner",
  "mediaUrl": "https://example.com/tournament-banner.jpg",
  "thumbnailUrl": null,
  "audience": "all",
  "targetUserIds": null,
  "priority": 20,
  "displayOrder": 0,
  "validFrom": "2024-01-20T00:00:00.000Z",
  "validUntil": "2024-01-22T23:59:59.000Z",
  "status": "active",
  "viewsCount": 0,
  "clicksCount": 0,
  "actionUrl": "/tournaments/weekend-special",
  "actionType": "tournament",
  "actionMetadata": {
    "tournamentId": "uuid"
  },
  "createdBy": {
    "id": "uuid",
    "email": "admin@example.com",
    "fullName": "Admin User"
  },
  "createdAt": "2024-01-19T10:00:00.000Z",
  "updatedAt": "2024-01-19T10:00:00.000Z"
}
```

**Error Responses**:
- `400 Bad Request` - Validation errors:
  ```json
  {
    "statusCode": 400,
    "message": [
      "title should not be empty",
      "offerType must be one of: banner, popup, notification, video",
      "targetUserIds is required when audience is 'specific'"
    ]
  }
  ```
- `401 Unauthorized`
- `403 Forbidden`

**Implementation Notes**:
- `createdBy` should be automatically set from the authenticated user
- `viewsCount` and `clicksCount` start at 0
- If `validUntil` is in the past, status should be set to `expired` automatically
- Backend should run a scheduled job to update expired offers

---

#### 2.4 Update Promotional Offer
**PUT** `/admin/offers/:id`

**Authorization**: `SUPER_ADMIN`, `ADMIN`, `MANAGER`

**Path Parameters**:
- `id` (required): Offer ID (UUID)

**Request Body** (all fields optional):
```json
{
  "title": "Updated Weekend Tournament",
  "description": "Updated description",
  "offerType": "popup",
  "mediaUrl": "https://example.com/new-banner.jpg",
  "thumbnailUrl": null,
  "audience": "verified_players",
  "targetUserIds": null,
  "priority": 25,
  "displayOrder": 1,
  "validFrom": "2024-01-21T00:00:00.000Z",
  "validUntil": "2024-01-23T23:59:59.000Z",
  "status": "active",
  "actionUrl": "/tournaments/updated-special",
  "actionType": "tournament",
  "actionMetadata": {
    "tournamentId": "uuid"
  }
}
```

**Response**: `200 OK`
```json
{
  "id": "uuid",
  "title": "Updated Weekend Tournament",
  "description": "Updated description",
  "offerType": "popup",
  "mediaUrl": "https://example.com/new-banner.jpg",
  "thumbnailUrl": null,
  "audience": "verified_players",
  "targetUserIds": null,
  "priority": 25,
  "displayOrder": 1,
  "validFrom": "2024-01-21T00:00:00.000Z",
  "validUntil": "2024-01-23T23:59:59.000Z",
  "status": "active",
  "viewsCount": 500,
  "clicksCount": 75,
  "actionUrl": "/tournaments/updated-special",
  "actionType": "tournament",
  "actionMetadata": {
    "tournamentId": "uuid"
  },
  "createdBy": {
    "id": "uuid",
    "email": "admin@example.com",
    "fullName": "Admin User"
  },
  "createdAt": "2024-01-19T10:00:00.000Z",
  "updatedAt": "2024-01-19T15:00:00.000Z"
}
```

**Error Responses**:
- `400 Bad Request` - Validation errors
- `401 Unauthorized`
- `403 Forbidden`
- `404 Not Found` - Offer not found

**Notes**:
- Only provided fields will be updated
- `viewsCount` and `clicksCount` are not updated via this endpoint (tracked separately)
- If `validUntil` is updated to a past date, status should be set to `expired`

---

#### 2.5 Update Offer Status
**PUT** `/admin/offers/:id/status`

**Authorization**: `SUPER_ADMIN`, `ADMIN`, `MANAGER`

**Path Parameters**:
- `id` (required): Offer ID (UUID)

**Request Body**:
```json
{
  "status": "active"
}
```

**Field Descriptions**:
- `status` (required, enum): `active` or `inactive`

**Response**: `200 OK`
```json
{
  "id": "uuid",
  "status": "active",
  "updatedAt": "2024-01-19T15:00:00.000Z"
}
```

**Error Responses**:
- `400 Bad Request` - Cannot activate expired offer:
  ```json
  {
    "statusCode": 400,
    "message": "Cannot activate expired offer. Update validUntil date first."
  }
  ```
- `401 Unauthorized`
- `403 Forbidden`
- `404 Not Found` - Offer not found

**Business Rules**:
- Cannot activate an offer if `validUntil` is in the past
- Must update `validUntil` first before activating an expired offer
- Can deactivate any offer regardless of validity dates

---

#### 2.6 Delete Promotional Offer
**DELETE** `/admin/offers/:id`

**Authorization**: `SUPER_ADMIN`, `ADMIN`, `MANAGER`

**Path Parameters**:
- `id` (required): Offer ID (UUID)

**Response**: `200 OK`
```json
{
  "success": true,
  "message": "Offer deleted successfully"
}
```

**Error Responses**:
- `401 Unauthorized`
- `403 Forbidden`
- `404 Not Found` - Offer not found

**Notes**:
- This is a hard delete operation
- Consider implementing soft delete if audit trail is required

---

#### 2.7 Upload Media for Offer
**POST** `/admin/offers/:id/upload-media`

**Authorization**: `SUPER_ADMIN`, `ADMIN`, `MANAGER`

**Path Parameters**:
- `id` (required): Offer ID (UUID)

**Request**: `multipart/form-data`
- `file` (required): File (image or video)
- `type` (optional, string): `"image"` or `"video"` (auto-detected if not provided)

**Response**: `200 OK`
```json
{
  "mediaUrl": "https://example.com/uploads/offer-media-uuid.jpg",
  "thumbnailUrl": null,
  "message": "Media uploaded successfully"
}
```

**For Video Files**:
```json
{
  "mediaUrl": "https://example.com/uploads/offer-video-uuid.mp4",
  "thumbnailUrl": "https://example.com/uploads/offer-video-uuid-thumb.jpg",
  "message": "Media uploaded successfully"
}
```

**Error Responses**:
- `400 Bad Request` - Invalid file type:
  ```json
  {
    "statusCode": 400,
    "message": "Invalid file type. Only images and videos are allowed."
  }
  ```
- `401 Unauthorized`
- `403 Forbidden`
- `404 Not Found` - Offer not found
- `413 Payload Too Large` - File size exceeds limit

**Implementation Notes**:
- Accept image formats: JPEG, PNG, GIF, WebP
- Accept video formats: MP4, WebM, MOV
- Maximum file size: 10MB for images, 50MB for videos
- Store files in cloud storage (S3, Cloudinary, etc.)
- Generate thumbnails automatically for video files
- Return public URLs for `mediaUrl` and `thumbnailUrl`
- Update the offer record with the new media URLs after upload

---

## Data Format Notes

### Push Notifications

**Audience Types**:
- `all`: All active players (`isActive = true` and `role = 'PLAYER'`)
- `new_players`: Players registered in last 30 days
- `verified_players`: Players with `kyc_status = 'verified'`
- `vip_players`: Players with VIP status (if applicable)
- `specific`: Specific players listed in `targetUserIds`

**Status Values**:
- `pending`: Scheduled for future delivery
- `sending`: Currently being sent
- `sent`: Successfully sent to all recipients
- `failed`: Failed to send
- `cancelled`: Cancelled before sending

### Promotional Offers

**Offer Types**:
- `banner`: Banner advertisement (displayed at top/bottom of screen)
- `popup`: Popup modal (shown on page load)
- `notification`: In-app notification
- `video`: Video advertisement

**Status Values**:
- `active`: Currently active and visible to players
- `inactive`: Manually deactivated
- `expired`: Past `validUntil` date (automatically set by backend)
- `draft`: Not yet published

**Priority System**:
- Priority range: 1-100 (higher = shown first)
- Within same priority, `displayOrder` determines order
- Active offers with higher priority are displayed first

**Action Types**:
- `tournament`: Redirects to tournament page
- `deposit`: Redirects to deposit page
- `table`: Redirects to table selection
- `external`: External URL redirect
- Custom action types can be defined

---

## Implementation Requirements

### Push Notifications

1. **Database Table**: `push_notifications` (see `DATABASE_SCHEMA.md`)
2. **Push Service Integration**: Integrate with FCM (Firebase Cloud Messaging) or APNS (Apple Push Notification Service)
3. **Scheduled Delivery**: Implement a job scheduler to send scheduled notifications
4. **Delivery Tracking**: Update `deliveredCount` and `failedCount` as notifications are delivered
5. **Open Tracking**: Track when players open notifications (requires player app integration)

### Promotional Offers

1. **Database Table**: `promotional_offers` (see `DATABASE_SCHEMA.md`)
2. **Media Storage**: Store media files in cloud storage (S3, Cloudinary, etc.)
3. **Thumbnail Generation**: Automatically generate thumbnails for video files
4. **Expiration Job**: Run a scheduled job to update expired offers (set status to `expired`)
5. **View/Click Tracking**: Implement separate endpoints to track views and clicks (not included in this doc)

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
- `409` - Conflict (e.g., duplicate entry)
- `413` - Payload Too Large (file upload size limit)
- `500` - Internal Server Error

---

## Summary

**Total Missing APIs: 12 endpoints**

### Push Notifications (5 endpoints):
1. `GET /admin/notifications` - List notifications
2. `GET /admin/notifications/:id` - Get notification by ID
3. `POST /admin/notifications` - Send notification
4. `DELETE /admin/notifications/:id` - Delete notification
5. `GET /admin/notifications/stats` - Get statistics

### Promotional Offers (7 endpoints):
1. `GET /admin/offers` - List offers
2. `GET /admin/offers/:id` - Get offer by ID
3. `POST /admin/offers` - Create offer
4. `PUT /admin/offers/:id` - Update offer
5. `PUT /admin/offers/:id/status` - Update offer status
6. `DELETE /admin/offers/:id` - Delete offer
7. `POST /admin/offers/:id/upload-media` - Upload media

All endpoints require JWT Bearer token authentication and implement role-based access control (RBAC) for authorization.

---

## Database Schema

Refer to `DATABASE_SCHEMA.md` for the complete database schema including:
- `push_notifications` table (Table 21)
- `promotional_offers` table (Table 22)

---

## Version History

- **v1.0** (2024-01-XX): Initial documentation for missing Push Notifications and Promotional Offers APIs

