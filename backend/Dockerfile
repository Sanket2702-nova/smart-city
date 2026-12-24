FROM dunglas/frankenphp:1-php8.4

# Install required PHP extensions for Laravel
RUN install-php-extensions \
    pdo_mysql \
    pdo_pgsql \
    pdo_sqlite \
    bcmath \
    intl \
    opcache \
    zip

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /app

# Install production PHP dependencies
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-scripts --no-autoloader --prefer-dist --no-interaction

# Copy application source
COPY . .

RUN composer dump-autoload --optimize --no-dev \
    && chown -R www-data:www-data /app/storage /app/bootstrap/cache

COPY Caddyfile /etc/caddy/Caddyfile

ENV PORT=8000
EXPOSE 8000

CMD ["frankenphp", "run", "--config", "/etc/caddy/Caddyfile"]
