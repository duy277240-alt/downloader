import os
import uuid
import threading

from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel

from . import config
from .jobs import store
from .downloader import extract_info, run_download, DownloadError

app = FastAPI(title="ByteForge Downloader API", version=config.APP_VERSION)

app.add_middleware(
    CORSMiddleware,
    allow_origins=os.environ.get("BF_CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def _startup():
    from .jobs import start_cleanup_thread
    start_cleanup_thread()


@app.get("/api/meta")
def get_meta():
    return {
        "version": config.APP_VERSION,
        "studio": config.APP_STUDIO,
        "video_qualities": config.VIDEO_QUALITIES,
        "video_containers": config.VIDEO_CONTAINERS,
        "audio_containers": config.AUDIO_CONTAINERS,
    }


class InfoRequest(BaseModel):
    url: str
    cookie_id: str | None = None


@app.post("/api/info")
def api_info(payload: InfoRequest):
    cookie_path = _cookie_path(payload.cookie_id)
    try:
        return extract_info(payload.url, cookie_path)
    except DownloadError as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/api/cookies")
async def upload_cookies(file: UploadFile = File(...)):
    content = await file.read()
    if len(content) > config.MAX_COOKIE_FILE_KB * 1024:
        raise HTTPException(status_code=413, detail="File cookie quá lớn.")
    cookie_id = uuid.uuid4().hex[:16]
    path = os.path.join(config.COOKIES_DIR, f"{cookie_id}.txt")
    with open(path, "wb") as f:
        f.write(content)
    return {"cookie_id": cookie_id}


def _cookie_path(cookie_id: str | None) -> str | None:
    if not cookie_id:
        return None
    path = os.path.join(config.COOKIES_DIR, f"{cookie_id}.txt")
    return path if os.path.exists(path) else None


class DownloadRequest(BaseModel):
    url: str
    audio_only: bool = False
    quality_id: str = "best"
    container: str = "mp4"
    cookie_id: str | None = None
    entry_ids: list[str] | None = None


@app.post("/api/download")
def api_download(payload: DownloadRequest):
    job = store.create()
    cookie_path = _cookie_path(payload.cookie_id)

    thread = threading.Thread(
        target=run_download,
        kwargs=dict(
            job=job,
            url=payload.url,
            audio_only=payload.audio_only,
            quality_id=payload.quality_id,
            container=payload.container,
            cookie_path=cookie_path,
            entry_ids=payload.entry_ids,
        ),
        daemon=True,
    )
    thread.start()
    return {"job_id": job.id}


@app.get("/api/jobs/{job_id}")
def api_job_status(job_id: str):
    job = store.get(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Không tìm thấy tác vụ.")
    return {
        "id": job.id,
        "status": job.status,
        "progress": job.progress,
        "speed": job.speed,
        "eta": job.eta,
        "title": job.title,
        "filename": job.filename,
        "error": job.error,
    }


@app.get("/api/jobs/{job_id}/file")
def api_job_file(job_id: str):
    job = store.get(job_id)
    if not job or job.status != "done" or not job.filepath:
        raise HTTPException(status_code=404, detail="File chưa sẵn sàng.")
    if not os.path.exists(job.filepath):
        raise HTTPException(status_code=404, detail="File đã bị xoá hoặc hết hạn.")
    return FileResponse(job.filepath, filename=job.filename)
