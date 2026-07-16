import os
import re
import uuid
from typing import Optional

import yt_dlp

from . import config
from .jobs import Job, store
from . import fallback_scraper


class DownloadError(Exception):
    pass


def _safe_filename(name: str) -> str:
    name = re.sub(r"[\\/:*?\"<>|]", "_", name).strip()
    return name[:150] if len(name) > 150 else name


def extract_info(url: str, cookie_path: Optional[str] = None) -> dict:
    """Lấy metadata của 1 video hoặc playlist/kênh mà KHÔNG tải file."""
    ydl_opts = {
        "quiet": True,
        "no_warnings": True,
        "skip_download": True,
        "extract_flat": "in_playlist",
        "noplaylist": False,
        "extractor_args": {
            "youtube": {"player_client": ["android", "web", "tv"]},
        },
    }
    if cookie_path:
        ydl_opts["cookiefile"] = cookie_path

    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(url, download=False)
    except yt_dlp.utils.DownloadError as e:
        # yt-dlp thất bại. Chỉ với Douyin/TikTok mới thử phương án dự phòng —
        # các nền tảng khác vẫn báo lỗi y hệt như trước (không đổi hành vi).
        if fallback_scraper.is_fallback_domain(url):
            try:
                fallback_info = fallback_scraper.fetch_fallback_info(url)
                fallback_info.pop("_fallback_video_url", None)
                return fallback_info
            except fallback_scraper.FallbackError as fe:
                raise DownloadError(f"{e} | Đã thử phương án dự phòng nhưng cũng thất bại: {fe}")
        raise DownloadError(str(e))

    if info is None:
        raise DownloadError("Không lấy được thông tin từ URL này.")

    is_playlist = info.get("_type") == "playlist" or "entries" in info

    if is_playlist:
        entries = []
        for e in info.get("entries") or []:
            if not e:
                continue
            entries.append({
                "id": e.get("id"),
                "url": e.get("url") or e.get("webpage_url"),
                "title": e.get("title") or "(Không có tiêu đề)",
                "thumbnail": e.get("thumbnail"),
                "duration": e.get("duration"),
            })
        return {
            "type": "playlist",
            "title": info.get("title") or "Playlist",
            "uploader": info.get("uploader"),
            "entry_count": len(entries),
            "entries": entries,
            "extractor": info.get("extractor_key"),
        }
    else:
        return {
            "type": "video",
            "title": info.get("title"),
            "uploader": info.get("uploader"),
            "thumbnail": info.get("thumbnail"),
            "duration": info.get("duration"),
            "extractor": info.get("extractor_key"),
        }


def _height_for_quality(quality_id: str) -> Optional[int]:
    for q in config.VIDEO_QUALITIES:
        if q["id"] == quality_id:
            return q["height"]
    return None


def run_download(
    job: Job,
    url: str,
    audio_only: bool,
    quality_id: str,
    container: str,
    cookie_path: Optional[str],
    entry_ids: Optional[list[str]] = None,
):
    job_dir = os.path.join(config.DOWNLOADS_DIR, job.id)
    os.makedirs(job_dir, exist_ok=True)
    outtmpl = os.path.join(job_dir, "%(title).150s.%(ext)s")

    def progress_hook(d):
        if d["status"] == "downloading":
            store.update(
                job.id,
                status="downloading",
                progress=_percent(d),
                speed=d.get("_speed_str"),
                eta=d.get("eta"),
            )
        elif d["status"] == "finished":
            store.update(job.id, status="processing", progress=99)

    ydl_opts = {
        "outtmpl": outtmpl,
        "quiet": True,
        "no_warnings": True,
        "noplaylist": entry_ids is None,
        "progress_hooks": [progress_hook],
        "merge_output_format": container if not audio_only else None,
        "extractor_args": {
            "youtube": {"player_client": ["android", "web", "tv"]},
        },
    }
    if cookie_path:
        ydl_opts["cookiefile"] = cookie_path
    if entry_ids:
        ydl_opts["playlist_items"] = ",".join(str(i) for i in entry_ids)

    if audio_only:
        ydl_opts["format"] = "bestaudio/best"
        ydl_opts["postprocessors"] = [{
            "key": "FFmpegExtractAudio",
            "preferredcodec": container,
            "preferredquality": "192",
        }]
    else:
        height = _height_for_quality(quality_id)
        if height:
            ydl_opts["format"] = (
                f"bestvideo[height<={height}][ext={container}]+bestaudio/"
                f"bestvideo[height<={height}]+bestaudio/best[height<={height}]"
            )
        else:
            ydl_opts["format"] = "bestvideo+bestaudio/best"

    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(url, download=True)
    except yt_dlp.utils.DownloadError as e:
        if fallback_scraper.is_fallback_domain(url) and not entry_ids:
            _run_fallback_download(job, url, job_dir, audio_only, container, str(e))
            return
        store.update(job.id, status="error", error=str(e))
        return

    # Nếu là playlist, đóng gói thành file .zip; nếu 1 file thì trả thẳng
    files = [f for f in os.listdir(job_dir) if not f.startswith(".")]
    if not files:
        store.update(job.id, status="error", error="Không tạo được file tải xuống.")
        return

    if len(files) == 1:
        filepath = os.path.join(job_dir, files[0])
        filename = files[0]
    else:
        import zipfile
        title = _safe_filename(info.get("title") or "playlist")
        zip_name = f"{title}.zip"
        filepath = os.path.join(job_dir, zip_name)
        with zipfile.ZipFile(filepath, "w") as zf:
            for f in files:
                zf.write(os.path.join(job_dir, f), arcname=f)
        filename = zip_name

    store.update(
        job.id,
        status="done",
        progress=100,
        filename=filename,
        filepath=filepath,
        title=info.get("title"),
    )


def _run_fallback_download(job: Job, url: str, job_dir: str, audio_only: bool, container: str, ytdlp_error: str):
    """Chỉ gọi khi yt-dlp đã thất bại VÀ url thuộc Douyin/TikTok. Tải qua
    thư viện dự phòng (không hỗ trợ chọn chất lượng, luôn lấy bản tốt nhất
    không watermark tìm được)."""
    store.update(job.id, status="downloading", progress=10)
    try:
        filepath, title = fallback_scraper.download_fallback_video(url, job_dir)
    except fallback_scraper.FallbackError as fe:
        store.update(
            job.id,
            status="error",
            error=f"{ytdlp_error} | Đã thử phương án dự phòng (Douyin/TikTok) nhưng cũng thất bại: {fe}",
        )
        return

    store.update(job.id, status="processing", progress=90)

    if audio_only:
        import subprocess
        audio_path = os.path.splitext(filepath)[0] + f".{container}"
        try:
            subprocess.run(
                ["ffmpeg", "-y", "-i", filepath, "-vn", audio_path],
                check=True, capture_output=True,
            )
            os.remove(filepath)
            filepath = audio_path
        except subprocess.CalledProcessError as pe:
            store.update(
                job.id, status="error",
                error=f"Tải video thành công nhưng tách audio thất bại: {pe.stderr.decode(errors='ignore')[:300]}",
            )
            return

    filename = os.path.basename(filepath)
    store.update(
        job.id,
        status="done",
        progress=100,
        filename=filename,
        filepath=filepath,
        title=title,
    )


def _percent(d: dict) -> float:
    total = d.get("total_bytes") or d.get("total_bytes_estimate")
    downloaded = d.get("downloaded_bytes", 0)
    if total:
        return round(downloaded / total * 100, 1)
    return 0.0
