FROM python:3.13-slim

RUN pip install --no-cache-dir --root-user-action=ignore "uv>=0.11,<0.12"

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    UV_PYTHON_DOWNLOADS=never \
    PATH="/app/.venv/bin:$PATH"

WORKDIR /app

COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev --no-cache

# Fayllar serverda faqat egasiga ochiq bo'lsa ham (umask 077), quyidagi "app" foydalanuvchisi ularni o'qiy oladi.
COPY --chmod=755 . .
# collectstatic bazaga ulanmaydi, sirlar shunchaki bo'sh bo'lmasligi kerak.
RUN SECRET_KEY=build POSTGRES_PASSWORD=build python manage.py collectstatic --noinput

RUN useradd --system --no-create-home app
USER app

EXPOSE 8000
CMD ["sh", "-c", "python manage.py migrate --noinput && exec gunicorn config.wsgi --bind 0.0.0.0:8000 --workers 2 --threads 4 --worker-tmp-dir /dev/shm --no-control-socket"]
