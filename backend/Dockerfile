FROM python:3.11-slim

# ffmpeg cần cho việc ghép audio/video và chuyển đổi định dạng
RUN apt-get update && \
    apt-get install -y --no-install-recommends ffmpeg curl && \
    rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app ./app

ENV BF_DATA_DIR=/app/data
RUN mkdir -p /app/data/downloads /app/data/cookies

EXPOSE 8000

# Render (và nhiều PaaS khác) inject biến PORT lúc chạy container.
# Nếu PORT không tồn tại (chạy local bằng docker-compose) thì mặc định 8000.
CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
