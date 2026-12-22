FROM dunglas/frankenphp:1-php8.3-bookworm

RUN cp "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini" \
    && install-php-extensions pdo_pgsql intl zip opcache

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
WORKDIR /app

COPY composer.json composer.lock ./
RUN composer install --no-dev --no-scripts --no-autoloader --prefer-dist --no-interaction

COPY . .
RUN mkdir -p bootstrap/cache storage/logs storage/framework/cache/data storage/framework/sessions storage/framework/views \
    && composer dump-autoload --no-dev --no-scripts --classmap-authoritative \
    && php artisan package:discover \
    && chown -R www-data:www-data bootstrap/cache storage /config/caddy /data/caddy \
    && setcap CAP_NET_BIND_SERVICE=+eip /usr/local/bin/frankenphp \
    && cp Caddyfile /etc/frankenphp/Caddyfile

# Jangan menjalankan "config:cache" di sini: variabel hosting baru tersedia saat container berjalan.
# CACHE_STORE harus "database" agar kunci transaksi dan batas login berlaku di semua instance.
ENV PORT=80 APP_ENV=production APP_DEBUG=false LOG_CHANNEL=stderr \
    CACHE_STORE=database SESSION_DRIVER=array QUEUE_CONNECTION=sync

USER www-data
CMD ["frankenphp", "run", "--config", "/etc/frankenphp/Caddyfile"]
