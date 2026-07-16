FROM python:3.11-slim

# ffmpeg: ghép audio/video. nodejs: yt-dlp cần 1 JS runtime để giải thử thách
# chữ ký (n-challenge/sig) mà YouTube dùng để chặn bot kể từ 2025-2026.
RUN apt-get update && \
    apt-get install -y --no-install-recommends ffmpeg curl nodejs && \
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
