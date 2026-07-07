# Project 0 - Distributed Rate Limiter API

A REST API for managing clients and enforcing per-client request limits with a Redis-backed token bucket algorithm. Client configurations are stored in MongoDB, cached in Redis, and exposed through an Express application with Prometheus metrics.

## Features

- Atomic token-bucket rate limiting through a Redis Lua script
- Per-client capacity and refill-rate configuration
- MongoDB persistence with Redis caching
- Client configuration CRUD endpoints
- Middleware support for client IDs supplied in headers or request bodies
- Prometheus application and rate-limit metrics
- Grafana and Prometheus development services through Docker Compose

## Tech Stack

- Node.js and Express
- MongoDB and Mongoose
- Redis
- Zod
- Prometheus and Grafana
- Docker Compose

## How It Works

1. A client is created with a bucket `capacity` and a `refillRate` in tokens per second.
2. Its configuration is persisted in MongoDB and cached in Redis.
3. Each rate-limit check runs `scripts/tokenBucket.lua` atomically in Redis.
4. One token is consumed when the request is allowed. Empty buckets return a denied result until enough tokens have accumulated.
5. Inactive bucket state expires from Redis after 24 hours.

## Prerequisites

- Node.js 22 or later
- npm
- MongoDB
- Redis
- Docker and Docker Compose (optional, for Prometheus and Grafana)

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env` file in the project root:

```env
PORT=3000
MONGODB_URL=mongodb://127.0.0.1:27017/project0
REDIS_URL=redis://127.0.0.1:6379
```

Do not commit `.env` files containing credentials.

### 3. Start MongoDB and Redis

Make sure both services are reachable using the URLs configured above.

### 4. Run the API

```bash
npm run dev
```

The API will be available at `http://localhost:3000` when `PORT=3000`.

## API Reference

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | API status message |
| `GET` | `/health` | Health check |
| `POST` | `/api/v1/client` | Create a client configuration |
| `GET` | `/api/v1/client/:clientId` | Get a client configuration |
| `PUT` | `/api/v1/client/:clientId` | Update a client configuration |
| `DELETE` | `/api/v1/client/:clientId` | Delete a client configuration |
| `POST` | `/api/v1/rate-limit/check` | Check and consume a token |
| `GET` | `/api/v1/test` | Protected test route; reads `x-client-id` |
| `POST` | `/api/v1/test` | Protected test route; reads `clientId` from the body |
| `GET` | `/api/v1/redis/test` | Verify Redis reads and writes |
| `GET` | `/api/v1/metrics` | Prometheus metrics |

### Create a client

```bash
curl -X POST http://localhost:3000/api/v1/client \
  -H "Content-Type: application/json" \
  -d '{"clientId":"demo-client","capacity":10,"refillRate":2,"plan":"free"}'
```

Fields:

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `clientId` | string | Yes | Unique client identifier |
| `capacity` | positive integer | Yes | Maximum tokens in the bucket |
| `refillRate` | positive number | Yes | Tokens restored per second |
| `plan` | string | No | `free`, `premium`, or `enterprise`; defaults to `free` |
| `enabled` | boolean | No | Whether rate-limit checks are permitted; defaults to `true` |

### Check a rate limit directly

```bash
curl -X POST http://localhost:3000/api/v1/rate-limit/check \
  -H "Content-Type: application/json" \
  -d '{"clientId":"demo-client"}'
```

Example response:

```json
{
  "result": {
    "allowed": true,
    "remaining": 9,
    "capacity": 10
  }
}
```

### Use the protected test route

```bash
curl http://localhost:3000/api/v1/test \
  -H "x-client-id: demo-client"
```

Protected routes include these response headers:

- `X-RateLimit-Limit`: configured bucket capacity
- `X-RateLimit-Remaining`: whole tokens remaining

When the bucket is empty, the middleware responds with HTTP `429 Too Many Requests`. Unknown clients return `404`, disabled clients return `403`, and missing client IDs return `400`.

## Monitoring

Start the included observability services after the API is running:

```bash
docker compose up -d
```

- Prometheus: `http://localhost:9090`
- Grafana: `http://localhost:3000`
- Metrics endpoint: `http://localhost:3000/api/v1/metrics`

The provided Prometheus configuration scrapes the host API at `host.docker.internal:3000` every five seconds. If the API uses another port, update `prometheus/prometheus.yml`. Grafana is not pre-provisioned; add Prometheus as a data source using `http://prometheus:9090` from inside the Compose network.

> **Port note:** Grafana and the example API configuration both use port `3000`. Change either the API `PORT` or Grafana's host-port mapping in `docker-compose.yml` before running both at the same time.

The application exports Node.js default metrics plus:

- `total_requests`
- `allowed_requests`
- `blocked_requests`
- `request_duration_seconds`

## Project Structure

```text
.
|-- config/          # MongoDB and Redis connections
|-- controllers/     # HTTP request handlers
|-- mertics/         # Prometheus metric definitions
|-- middleware/      # Rate-limiting middleware
|-- models/          # Mongoose models
|-- prometheus/      # Prometheus scrape configuration
|-- routes/          # Express routers
|-- scripts/         # Atomic Redis Lua token-bucket script
|-- services/        # Client, cache, and rate-limit logic
|-- validations/     # Zod request schemas
|-- app.js           # Express application setup
|-- server.js        # Database connections and server startup
`-- docker-compose.yml
```

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the API with Nodemon and reload on changes |
| `npm test` | Placeholder only; automated tests are not configured yet |

## Notes

- MongoDB and Redis must be available before the server starts.
- The Compose file currently runs only Prometheus and Grafana; it does not start the API, MongoDB, or Redis.
- The current Dockerfile invokes `npm start`, but no `start` script is defined in `package.json`. Use `npm run dev` locally, or add a production `start` script before building the application image.

## License

This project is licensed under the ISC License, as declared in `package.json`.
