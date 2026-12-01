FROM python:3.13-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1 \
    DJANGO_DB_PATH=/app/data/db.sqlite3 \
    NUTRISCAN_MODEL_PATH=/app/nutriscan_model.joblib

WORKDIR /app

COPY requirements.txt .
RUN pip install -r requirements.txt

COPY NutriScan/ ./
COPY nutriscan_model.joblib ./
COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh

RUN DJANGO_SECRET_KEY=build-only python manage.py collectstatic --noinput \
    && useradd --create-home --uid 1000 app \
    && mkdir -p /app/data \
    && chown -R app:app /app/data \
    && chmod +x /usr/local/bin/docker-entrypoint.sh

USER app

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
    CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:8000/', timeout=4)" || exit 1

ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["gunicorn", "NutriScan.wsgi:application", "--bind", "0.0.0.0:8000", "--workers", "3", "--access-logfile", "-"]
