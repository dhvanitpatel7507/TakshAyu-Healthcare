# TakshAyu Healthcare — Production Container for Google Cloud Run
FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PORT=8080

WORKDIR /app

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application source and static/template assets
COPY . .

# Ensure upload directories exist at runtime
RUN mkdir -p static/uploads/products static/uploads/catalog static/uploads/certs

EXPOSE 8080

# Cloud Run injects $PORT; use 2 workers x 4 threads for concurrent Flask requests
CMD ["sh", "-c", "exec gunicorn --bind 0.0.0.0:${PORT:-8080} --workers 2 --threads 4 --timeout 120 wsgi:app"]
