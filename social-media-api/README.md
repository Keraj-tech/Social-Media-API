# Social Media Platform REST API

A production-ready, secure, and scalable REST API for a modern social media platform — built with Node.js, Express, and MongoDB, following Clean Architecture and industry best practices.

Supports user auth, profiles, posts, comments, likes, follow/unfollow, a personalized feed, and search — the core building blocks of a Twitter/Instagram-style app.

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Folder Structure](#folder-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Running the App](#running-the-app)
- [API Documentation](#api-documentation)
- [API Endpoints](#api-endpoints)
- [Business Rules](#business-rules)
- [Security](#security)
- [Testing](#testing)
- [Docker & Deployment](#docker--deployment)
- [Postman Collection](#postman-collection)
- [Roadmap / Bonus Features](#roadmap--bonus-features)

---

## Tech Stack

| Layer          | Technology                                      |
|----------------|--------------------------------------------------|
| Runtime        | Node.js 18+                                      |
| Framework      | Express.js                                       |
| Database       | MongoDB + Mongoose ODM                           |
| Auth           | JWT (access + refresh tokens), bcrypt hashing    |
| Validation     | express-validator                                |
| Security       | Helmet, CORS, rate limiting, mongo-sanitize, xss-clean, hpp |
| File Upload    | Multer (local disk; Cloudinary-ready)            |
| Docs           | Swagger / OpenAPI 3.0 (swagger-jsdoc + swagger-ui-express) |
| Logging        | Winston + Morgan                                 |
| Testing        | Jest + Supertest + mongodb-memory-server         |
| Containerization | Docker + Docker Compose                        |
| CI/CD          | GitHub Actions                                   |

## Folder Structure

```
social-media-api/
├── src/
│   ├── config/          # env, database, swagger configuration
│   ├── controllers/     # HTTP layer — request/response only
│   ├── services/        # business logic (the "brains" of the app)
│   ├── models/          # Mongoose schemas
│   ├── routes/          # Express routers + Swagger JSDoc annotations
│   ├── middlewares/     # auth, validation, rate limiting, uploads, errors
│   ├── validators/      # express-validator rule chains
│   ├── utils/           # logger, catchAsync, apiResponse, token helpers
│   ├── errors/          # centralized AppError class
│   ├── constants/       # enums shared across the app
│   └── app.js           # Express app assembly (middleware + routes)
├── tests/                # Jest + Supertest integration tests
├── uploads/              # local file storage for avatars/post media
├── .github/workflows/    # CI pipeline
├── Dockerfile
├── docker-compose.yml
├── server.js             # process entrypoint (DB connect + listen)
├── .env.example
└── package.json
```

**Why this structure?** Controllers stay thin (parse request → call service → shape response). Services own business rules and are framework-agnostic, so they're easy to unit test and reuse (e.g., from a future GraphQL layer or background job). Models are pure data + schema-level rules. This separation is what lets the same codebase scale from a weekend project to a multi-team backend.

## Getting Started

### Prerequisites

- Node.js >= 18
- MongoDB (local instance or MongoDB Atlas)
- npm

### Installation

```bash
git clone <your-repo-url>
cd social-media-api
npm install
cp .env.example .env
# edit .env with your own secrets and Mongo URI
```

## Environment Variables

All configuration lives in `.env` (see `.env.example` for the full list). Key variables:

| Variable | Description |
|---|---|
| `PORT` | Port the server listens on |
| `MONGO_URI` | MongoDB connection string |
| `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` / `JWT_RESET_SECRET` | Distinct secrets per token type — **never reuse one secret for everything** |
| `JWT_ACCESS_EXPIRES_IN` | Access token lifetime (short-lived, e.g. `15m`) |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token lifetime (long-lived, e.g. `7d`) |
| `RATE_LIMIT_MAX` / `AUTH_RATE_LIMIT_MAX` | Global and auth-specific rate limits |
| `MAX_FILE_UPLOAD_MB` | Max upload size for avatars/post media |

In production, generate strong random secrets, e.g.:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

## Running the App

```bash
# development (auto-restart via nodemon)
npm run dev

# production
npm start
```

The API will be available at `http://localhost:5000/api/v1`, with:

- Health check: `GET /health`
- Swagger UI: `GET /api-docs`

## API Documentation

Interactive Swagger/OpenAPI docs are auto-generated from JSDoc comments in `src/routes/*.js` and served at **`/api-docs`** when the server is running. This is the source of truth for request/response shapes, and it stays in sync with the code since it's generated from the same route files.

## API Endpoints

### Auth — `/api/v1/auth`
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/register` | – | Register a new user |
| POST | `/login` | – | Login, returns access token + refresh cookie |
| POST | `/logout` | ✅ | Invalidate current refresh token |
| POST | `/refresh-token` | – | Exchange refresh token for new access token |
| POST | `/forgot-password` | – | Request password reset token |
| POST | `/reset-password` | – | Reset password using token |
| PATCH | `/change-password` | ✅ | Change password (logged in) |
| DELETE | `/delete-account` | ✅ | Deactivate account |
| GET | `/me` | ✅ | Get current authenticated user |

### Users — `/api/v1/users`
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/profile` | ✅ | Get own profile |
| PUT | `/profile` | ✅ | Update own profile |
| DELETE | `/profile` | ✅ | Deactivate own profile |
| POST | `/profile/avatar` | ✅ | Upload avatar or cover photo (`?type=cover`) |
| GET | `/search?q=` | ✅ | Search users |
| GET | `/suggested` | ✅ | Suggested users to follow |
| GET | `/:id` | – | Get public profile by id |
| GET | `/:id/followers` | – | List followers |
| GET | `/:id/following` | – | List following |
| POST | `/:id/follow` | ✅ | Follow a user |
| DELETE | `/:id/unfollow` | ✅ | Unfollow a user |
| GET | `/:id/mutual` | ✅ | Mutual followers with a user |

### Posts — `/api/v1/posts`
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/` | ✅ | Create post (supports up to 4 images) |
| GET | `/` | optional | List posts (pagination, sort, filter by author/hashtag) |
| GET | `/search?q=` | – | Full-text search posts |
| GET | `/:id` | – | Get single post |
| PUT | `/:id` | ✅ | Update own post |
| DELETE | `/:id` | ✅ | Delete own post (soft delete) |
| POST | `/:id/like` | ✅ | Like a post |
| DELETE | `/:id/like` | ✅ | Unlike a post |
| GET | `/:id/likes` | – | List users who liked a post |
| POST | `/:id/comments` | ✅ | Add a comment (or reply via `parentComment`) |
| GET | `/:id/comments` | – | List top-level comments |

### Comments — `/api/v1/comments`
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| PUT | `/:id` | ✅ | Edit own comment |
| DELETE | `/:id` | ✅ | Delete own comment |

### Feed — `/api/v1/feed`
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/` | ✅ | Personalized feed: own posts + posts from followed users, newest first |

## Business Rules

- A user cannot like the same post twice (`409 Conflict` on retry).
- A user cannot follow themselves, or follow the same user twice.
- Only the author (or an admin) can edit/delete a post or comment.
- Passwords are never included in any API response (`select: false` at the schema level).
- All private routes require a valid JWT access token.
- Follow/unfollow updates `followersCount`/`followingCount` atomically inside a MongoDB transaction to keep the social graph consistent.
- Posts and comments use soft deletes (`isDeleted` flag) so they can be audited/restored rather than being destroyed outright.

## Security

- **Password hashing**: bcrypt with a cost factor of 12.
- **JWT auth**: short-lived access tokens + long-lived refresh tokens stored as httpOnly, secure, sameSite cookies. Refresh tokens are tracked per-user so they can be revoked (logout / password change invalidates them).
- **Role-based authorization**: `restrictTo('admin', 'moderator')` middleware guards privileged routes.
- **Rate limiting**: global limiter on all `/api/v1` routes, plus a stricter limiter on auth endpoints to slow down brute-force/credential-stuffing attempts.
- **Helmet**: sets secure HTTP headers.
- **CORS**: locked to `CLIENT_URL` with credentials support.
- **NoSQL injection protection**: `express-mongo-sanitize` strips `$`/`.` operators from user input.
- **XSS protection**: `xss-clean` sanitizes request data.
- **HPP protection**: guards against HTTP parameter pollution.
- **Input validation**: every mutating route is validated with `express-validator` before it reaches a controller.
- **Centralized error handling**: no stack traces or internal details leak in production responses.

## Testing

Tests use Jest + Supertest against an in-memory MongoDB instance (`mongodb-memory-server`), so they run without needing a real database.

```bash
npm test
```

Coverage includes: registration/login/validation edge cases, protected route access, post CRUD + ownership checks, duplicate-like prevention, comment creation, and the full follow/unfollow business-rule set (no self-follow, no duplicate follow).

> Note: dependencies must be installed (`npm install`) before running tests in your own environment with network access.

## Docker & Deployment

### Local, via Docker Compose (API + MongoDB)

```bash
docker compose up --build
```

This starts the API on `:5000` and a MongoDB instance on `:27017`, wired together automatically.

### Deploying elsewhere

- **Render / Railway**: connect your GitHub repo, set the environment variables from `.env.example`, and point the start command to `npm start` (or use the included `Dockerfile`).
- **MongoDB Atlas**: swap `MONGO_URI` for your Atlas connection string — no code changes needed.
- **AWS EC2**: build the Docker image, push to ECR, and run behind an ALB / Nginx reverse proxy with TLS termination.
- **CI/CD**: `.github/workflows/ci.yml` runs lint + tests on every push/PR across Node 18 and 20, then verifies the Docker image builds.

## Postman Collection

Import [`postman_collection.json`](./postman_collection.json) into Postman. It includes every endpoint pre-wired with a `{{baseUrl}}` variable and automatic token capture (register/login responses populate `{{accessToken}}` for subsequent requests via a test script).

## Roadmap / Bonus Features

The architecture is intentionally extensible. Not yet implemented, but straightforward to add on top of the existing service layer:

- Real-time updates via Socket.io (notifications, live comment/like counts)
- Stories, bookmarks/saved posts, post sharing/reposts
- Trending posts & hashtags (aggregation pipeline over recent likes/comments)
- Admin dashboard + role management UI
- Report/block/mute users
- Email verification and transactional email delivery (SMTP hook is already stubbed in `.env.example`)
- Cloudinary-backed media storage (swap the local `multer.diskStorage` for `multer-storage-cloudinary`)

## License

MIT
