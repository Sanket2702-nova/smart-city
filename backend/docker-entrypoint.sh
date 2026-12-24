#!/bin/sh
set -e

# Ensure storage and cache directories are writable
mkdir -p /app/storage/framework/cache/data \
         /app/storage/framework/sessions \
         /app/storage/framework/views \
         /app/storage/logs \
         /app/bootstrap/cache

# Default to SQLite in /tmp if no external DB is configured
export DB_CONNECTION="${DB_CONNECTION:-sqlite}"
if [ "$DB_CONNECTION" = "sqlite" ]; then
    export DB_DATABASE="${DB_DATABASE:-/tmp/database.sqlite}"
    if [ ! -f "$DB_DATABASE" ]; then
        touch "$DB_DATABASE"
    fi
fi

# Fallback APP_KEY if not provided in Vercel environment variables
if [ -z "$APP_KEY" ]; then
    export APP_KEY="$(php /app/artisan key:generate --show --no-interaction)"
    echo "WARNING: APP_KEY is not set; using a temporary generated key. Set APP_KEY in Vercel Environment Variables."
fi

# Run migrations and seed idempotently
if [ "$DB_CONNECTION" = "sqlite" ]; then
    php /app/artisan migrate --force --seed --no-interaction || true
fi

exec frankenphp run --config /etc/caddy/Caddyfile
