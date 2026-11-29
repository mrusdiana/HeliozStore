#!/bin/sh
set -e

if [ "$RUN_SETUP" = "true" ]; then
  php artisan migrate --force
  php artisan db:seed --force
  php artisan storage:link || true
fi

exec "$@"