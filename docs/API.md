# StudySphere REST API Reference

Base URL (local): `http://localhost:5000/api`

All responses follow a consistent JSON envelope:

```json
// Success
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {}
}

// Error
{
  "success": false,
  "message": "Validation failed",
  "errors": [{ "field": "email", "message": "Please provide a valid email address" }]
}
```

## Authentication

Protected endpoints accept either:
- `Authorization: Bearer <jwt>` header
- `studysphere_token` HTTP-only cookie

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server & MongoDB connection status |
| `POST` | `/api/auth/register` | Public | Register account (rate limited) |
| `POST` | `/api/auth/login` | Public | Sign in & issue JWT (rate limited) |
| `GET` | `/api/auth/me` | Protected | Fetch authenticated user |
| `PATCH` | `/api/auth/password` | Protected | Verify current password & update password |
| `POST` | `/api/auth/logout` | Public | Clear auth cookie |

## Users

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/users/profile` | Get student profile |
| `PUT` | `/api/users/profile` | Update profile fields (whitelisted) |
| `PATCH` | `/api/users/preferences` | Update display/calendar/notification preferences |
| `GET` | `/api/users/export` | Export all user-owned subjects, tasks, events, and notes as JSON |

## Subjects

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/subjects` | List user's subjects |
| `GET` | `/api/subjects/:id` | Get subject with linked tasks, notes, and events |
| `POST` | `/api/subjects` | Create a subject |
| `PUT` | `/api/subjects/:id` | Update a subject |
| `PATCH` | `/api/subjects/:id/progress` | Quick-update `syllabusCompleted` (`0–100`) |
| `DELETE` | `/api/subjects/:id` | Delete a subject and unlink references |

## Tasks

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/tasks` | List tasks (`status`, `priority`, `subject`, `overdue=true`, `dueBefore`, `dueAfter`, `sort`, `page`, `limit`) |
| `GET` | `/api/tasks/:id` | Get single task |
| `POST` | `/api/tasks` | Create a task |
| `PUT` | `/api/tasks/:id` | Update task fields |
| `PATCH` | `/api/tasks/:id/status` | Toggle or set task status (`pending`, `in-progress`, `completed`) |
| `PATCH` | `/api/tasks/bulk-status` | Bulk-update status for `taskIds[]` |
| `DELETE` | `/api/tasks/:id` | Delete a task |

## Calendar Events

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/events` | List events (`start`, `end`, `eventType`, `category`, `subject`) |
| `GET` | `/api/events/upcoming` | Upcoming events within `days` window + schedule `conflicts[]` |
| `GET` | `/api/events/:id` | Get single event |
| `POST` | `/api/events` | Create event (validates `endDate >= startDate`) |
| `PUT` | `/api/events/:id` | Update or reschedule event |
| `DELETE` | `/api/events/:id` | Delete event |

## Notes

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/notes` | List notes (`search`, `tag`, `subject`, `pinned=true`, `sort`, `page`, `limit`) |
| `GET` | `/api/notes/tags` | Aggregate distinct user tags with counts |
| `GET` | `/api/notes/:id` | Get single note |
| `POST` | `/api/notes` | Create note |
| `PUT` | `/api/notes/:id` | Update note |
| `PATCH` | `/api/notes/:id/pin` | Toggle pinned state |
| `DELETE` | `/api/notes/:id` | Delete note |

## Notifications (In-App Only)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/notifications` | List notifications + `unreadCount` |
| `PATCH` | `/api/notifications/:id/read` | Mark single notification read |
| `PATCH` | `/api/notifications/read-all` | Mark all notifications read |
| `DELETE` | `/api/notifications/:id` | Delete single notification |
| `DELETE` | `/api/notifications` | Clear all user notifications |

## Analytics

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/analytics/dashboard` | Summary KPIs, `studyStreakDays`, `overdueTasks`, today/upcoming events |
| `GET` | `/api/analytics/weekly` | 7-day study hours & completed tasks |
| `GET` | `/api/analytics/monthly` | 6-month study hours & completion rate trends |
| `GET` | `/api/analytics/subjects` | Subject-wise study distribution, syllabus %, tasks, and notes |
