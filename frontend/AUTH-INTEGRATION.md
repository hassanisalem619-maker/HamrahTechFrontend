# Frontend authentication and admin access

The admin routes are under `/admin`. The frontend checks the current Laravel
session before rendering them, redirects signed-out visitors to `/login`, and
requires the API user response to include an administrator role. There is no
demo login, client-side registration, or local-storage auth token.

## API configuration

Set these variables in the project-root environment (see the root `.env.example`):

- `VITE_API_BASE_URL`: API base URL, ending in `/api/v1`.
- `VITE_API_CSRF_URL`: Laravel Sanctum CSRF cookie URL.

The client uses credentialed requests and the Sanctum `XSRF-TOKEN` cookie:

| Method | Path | Expected response / behavior |
|---|---|---|
| GET | `/sanctum/csrf-cookie` | Set Sanctum CSRF cookies before login/logout. |
| POST | `/login` | Validate credentials and create a server session. |
| GET | `/user` | Return the authenticated user, including `id`, `name`, `email`, and `role`. |
| POST | `/logout` | Invalidate the server session. |

`/user` may return the user directly or as `{ "user": { ... } }`. Admin roles
recognized by the frontend are `admin`, `administrator`, and `super_admin`.
The backend should return a stable role value for each authenticated account.

## Authorization boundary

The route guard is a user-interface safeguard only. It is not a security
boundary: the Laravel API must independently require authentication and enforce
the admin role (or an explicit admin permission) on every `/admin/*` endpoint.
Never rely on the client-side guard to protect data or operations.

For cross-origin Sanctum authentication, configure the backend's stateful
domains, session cookie, and CORS to allow the frontend origin and credentials.
Do not enable public self-registration that can grant an administrator role.

Page content and media editor contracts are listed in
`resources/js/API.ts`; the
current local-preview editor does not publish changes until its API endpoints
are implemented and connected.
