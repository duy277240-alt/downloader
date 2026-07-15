import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = Path(os.environ.get("BF_DATA_DIR", BASE_DIR / "data"))
DOWNLOADS_DIR = DATA_DIR / "downloads"
COOKIES_DIR = DATA_DIR / "cookies"

DOWNLOADS_DIR.mkdir(parents=True, exist_ok=True)
COOKIES_DIR.mkdir(parents=True, exist_ok=True)

# Tự động xoá file/job sau bao nhiêu giây (mặc định 2 giờ)
JOB_TTL_SECONDS = int(os.environ.get("BF_JOB_TTL_SECONDS", 2 * 60 * 60))

# Giới hạn dung lượng cookie file (KB) để tránh upload rác
MAX_COOKIE_FILE_KB = 512

# Danh sách chất lượng video cho phép chọn (chiều cao tối đa, nhãn hiển thị)
VIDEO_QUALITIES = [
    {"id": "best", "height": None, "label": "Tốt nhất có thể"},
    {"id": "2160", "height": 2160, "label": "2160p (4K)"},
    {"id": "1440", "height": 1440, "label": "1440p (2K)"},
    {"id": "1080", "height": 1080, "label": "1080p (Full HD)"},
    {"id": "720", "height": 720, "label": "720p (HD)"},
    {"id": "480", "height": 480, "label": "480p"},
    {"id": "360", "height": 360, "label": "360p"},
]

VIDEO_CONTAINERS = ["mp4", "mkv", "webm"]
AUDIO_CONTAINERS = ["mp3", "m4a", "opus", "wav"]

APP_VERSION = "v1.1.2"
APP_STUDIO = "BYTEFORGE STUDIO"
