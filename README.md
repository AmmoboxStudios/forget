# <img width="32" height="32" alt="logo" src="https://github.com/opariffazman/forget/blob/main/public/logo.png" /> Forget

A simple, secure, self-destructing note sharing web app.

## Features

- **Client-side AES-GCM encryption** - Notes are encrypted in your browser before being sent
- **Self-destructing** - Notes are deleted immediately after being read
- **No permanent storage** - Notes expire after a some time you set
- **Customizable branding** - Add your company logo and links

## Quick Start

### Option 1: Using Pre-built Image

Create a `docker-compose.yml`:

```yaml
services:
  forget:
    image: ghcr.io/opariffazman/forget:latest
    ports:
      - "8081:8081"
    environment:
      - PORT=8081
      - STORAGE_BACKEND=memory
      - NOTE_TTL=60
      # Optional branding
      # - COMPANY_LOGO_URL=https://example.com/logo.png
      # - COMPANY_SITE_URL=https://example.com
    restart: unless-stopped

  # Optional: Add Redis for persistent storage
  # redis:
  #   image: redis:alpine
  #   restart: unless-stopped
  #   volumes:
  #     - redis-data:/data

# volumes:
#   redis-data:
```

### Option 2: Use `docker-compose.yml` in this repo

Clone this repo:
```bash
git@github.com:opariffazman/forget.git && cd forget
```

Then run:
```bash
docker-compose up -d
```

Access the web app at `http://localhost:8081`

### Option 3: Use Cloudflare Workers

Cloudflare account is needed for this to work

Install dependencies: `npm install`

Authenticate: `npx wrangler login`

Create KV namespace:
```bash
npx wrangler kv namespace create "NOTES"
```

Update `wrangler.toml` with the namespace ID returned above:
```toml
kv_namespaces = [{ binding = "NOTES", id = "your-namespace-id" }]
```

Deploy:
```bash
npm run deploy
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `8081` | Server port |
| `STORAGE_BACKEND` | `memory` | Storage backend: `memory` or `redis` (not needed for cloudflare workers) |
| `REDIS_URL` | `redis://localhost:6379` | Redis connection URL (if using Redis) |
| `NOTE_TTL` | `60` | Note time-to-live in seconds |
| `COMPANY_LOGO_URL` | - | Optional: URL to company logo image |
| `COMPANY_SITE_URL` | - | Optional: URL to company website |

## Storage Backends (Not applicable for Cloudflare Workers)

### Memory Storage
- Simple, no external dependencies
- Notes stored in process memory

### Redis Storage
- Persistent storage that survives server restart

