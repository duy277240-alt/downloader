"""
Phương án dự phòng CHỈ dùng khi yt-dlp thất bại với URL Douyin/TikTok.

yt-dlp là phương án chính cho MỌI nền tảng. Module này chỉ được gọi tới khi
extract_info()/run_download() của yt-dlp đã raise lỗi VÀ url thuộc domain
Douyin/TikTok — dùng thư viện `douyin-tiktok-scraper` (dựa trên dự án
Evil0ctal/Douyin_TikTok_Download_API) để tự giải mã chữ ký request riêng
của ByteDance, vốn được cập nhật thường xuyên hơn phần Douyin trong yt-dlp.

LƯU Ý: cấu trúc JSON trả về của thư viện này không có schema chính thức rõ
ràng, nên hàm _deep_find_url bên dưới dò tìm linh hoạt qua nhiều key có thể
có, thay vì cứng nhắc 1 đường dẫn cụ thể. Nếu thư viện đổi cấu trúc trả về,
có thể cần bổ sung thêm tên key vào danh sách ưu tiên bên dưới.
"""
import asyncio
import os
from typing import Optional
from urllib.parse import urlparse

import httpx

FALLBACK_DOMAINS = (
    "douyin.com",
    "iesdouyin.com",
    "tiktok.com",
)

# Thứ tự ưu tiên các key có thể chứa link video không watermark, từ nhiều
# phiên bản/schema khác nhau đã thấy trong tài liệu của dự án gốc.
_VIDEO_URL_KEYS = [
    "nwm_video_url_HQ",
    "nwm_video_url",
    "download_no_watermark_addr",
    "play_addr",
    "playAddr",
]
_TITLE_KEYS = ["desc", "title", "aweme_id"]
_THUMB_KEYS = ["cover", "origin_cover", "dynamic_cover", "thumbnail"]


class FallbackError(Exception):
    pass


def is_fallback_domain(url: str) -> bool:
    try:
        host = urlparse(url).netloc.lower()
    except ValueError:
        return False
    return any(d in host for d in FALLBACK_DOMAINS)


def _deep_find(obj, key_names, inside=False):
    """Dò tìm đệ quy: trả về chuỗi URL (http...) đầu tiên tìm thấy bên
    trong (hoặc bên dưới) một key có tên nằm trong key_names."""
    if isinstance(obj, str):
        if inside and obj.startswith("http"):
            return obj
        return None
    if isinstance(obj, dict):
        for k in key_names:
            if k in obj:
                found = _deep_find(obj[k], key_names, inside=True)
                if found:
                    return found
        for v in obj.values():
            found = _deep_find(v, key_names, inside=inside)
            if found:
                return found
    elif isinstance(obj, list):
        for item in obj:
            found = _deep_find(item, key_names, inside=inside)
            if found:
                return found
    return None


def _deep_find_text(obj, key_names):
    if isinstance(obj, dict):
        for k in key_names:
            v = obj.get(k)
            if isinstance(v, str) and v.strip():
                return v.strip()
        for v in obj.values():
            found = _deep_find_text(v, key_names)
            if found:
                return found
    elif isinstance(obj, list):
        for item in obj:
            found = _deep_find_text(item, key_names)
            if found:
                return found
    return None


def _run_hybrid_parsing(url: str) -> dict:
    # Import trễ để backend vẫn khởi động được kể cả khi thư viện dự phòng
    # gặp sự cố cài đặt (yt-dlp vẫn hoạt động bình thường cho các nền tảng khác).
    from douyin_tiktok_scraper.scraper import Scraper

    async def _go():
        api = Scraper()
        return await api.hybrid_parsing(url)

    return asyncio.run(_go())


def fetch_fallback_info(url: str) -> dict:
    """Lấy metadata (title/thumbnail) qua thư viện dự phòng, không tải file."""
    try:
        result = _run_hybrid_parsing(url)
    except Exception as e:
        raise FallbackError(f"Fallback scraper lỗi: {e}")

    video_url = _deep_find(result, _VIDEO_URL_KEYS)
    if not video_url:
        raise FallbackError("Fallback scraper không tìm thấy link video không watermark.")

    title = _deep_find_text(result, _TITLE_KEYS) or "Douyin/TikTok video"
    thumbnail = _deep_find(result, _THUMB_KEYS)

    return {
        "type": "video",
        "title": title,
        "uploader": None,
        "thumbnail": thumbnail,
        "duration": None,
        "extractor": "DouyinTikTokFallback",
        "_fallback_video_url": video_url,
    }


def download_fallback_video(url: str, dest_dir: str) -> tuple[str, str]:
    """Tải video qua thư viện dự phòng, trả về (filepath, title).
    Lưu ý: không hỗ trợ chọn chất lượng — luôn lấy bản tốt nhất không
    watermark mà thư viện tìm được."""
    info = fetch_fallback_info(url)
    video_url = info["_fallback_video_url"]
    title = info["title"]

    safe_title = "".join(c for c in title if c not in '\\/:*?"<>|')[:100] or "video"
    filepath = os.path.join(dest_dir, f"{safe_title}.mp4")

    headers = {
        "User-Agent": (
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
            "(KHTML, like Gecko) Chrome/124.0 Safari/537.36"
        ),
        "Referer": "https://www.douyin.com/",
    }

    try:
        with httpx.stream("GET", video_url, headers=headers, follow_redirects=True, timeout=60) as resp:
            resp.raise_for_status()
            with open(filepath, "wb") as f:
                for chunk in resp.iter_bytes():
                    f.write(chunk)
    except Exception as e:
        raise FallbackError(f"Tải file qua fallback thất bại: {e}")

    return filepath, title
