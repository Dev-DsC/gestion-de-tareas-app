#!/bin/sh
set -e

flask db upgrade

# One worker with threads: the default in-memory rate limiter is per process.
# Set RATELIMIT_STORAGE_URI (for example Redis) before adding workers.
exec gunicorn wsgi:app \
  --bind 0.0.0.0:8000 \
  --workers 1 \
  --threads 4 \
  --access-logfile - \
  --forwarded-allow-ips "*"
