# <img width="32" height="32" alt="logo" src="https://github.com/opariffazman/forget/blob/main/public/logo.png" /> Fire & Forget

A secure, self-destructing note sharing application with client-side encryption.

## Features

- **Client-side AES-GCM encryption** - Notes are encrypted in your browser before being sent
- **Self-destructing** - Notes are deleted immediately after being read once
- **No permanent storage** - Notes expire after a configurable TTL (default: 60 seconds)
- **Privacy-focused** - Encryption keys never leave your browser or touch the server
- **Customizable branding** - Add your company logo and links
- **Light/Dark theme** - Respects user's system preference

## Quick Start

### Using Docker

#### Option 1: Using Pre-built Image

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
      - NOTE_TTL=3600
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

#### Option 2: Use docker-compose.yml in repo for development

Then run:
```bash
docker-compose up -d
```

Access the app at `http://localhost:8081`

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `8787` | Server port |
| `STORAGE_BACKEND` | `memory` | Storage backend: `memory` or `redis` |
| `REDIS_URL` | `redis://localhost:6379` | Redis connection URL (if using Redis) |
| `NOTE_TTL` | `60` | Note time-to-live in seconds |
| `COMPANY_LOGO_URL` | - | Optional: URL to company logo image |
| `COMPANY_SITE_URL` | - | Optional: URL to company website |

## Storage Backends

### Memory Storage (Default)
- Simple, no external dependencies
- Notes stored in process memory

### Redis Storage Support
- Persistent storage that survives server restart

