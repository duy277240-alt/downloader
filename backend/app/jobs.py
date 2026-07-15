import threading
import time
import uuid
from dataclasses import dataclass, field
from typing import Optional

from . import config


@dataclass
class Job:
    id: str
    status: str = "queued"  # queued | downloading | processing | done | error
    progress: float = 0.0
    speed: Optional[str] = None
    eta: Optional[int] = None
    title: Optional[str] = None
    filename: Optional[str] = None
    filepath: Optional[str] = None
    error: Optional[str] = None
    created_at: float = field(default_factory=time.time)


class JobStore:
    def __init__(self):
        self._jobs: dict[str, Job] = {}
        self._lock = threading.Lock()

    def create(self) -> Job:
        job = Job(id=uuid.uuid4().hex[:12])
        with self._lock:
            self._jobs[job.id] = job
        return job

    def get(self, job_id: str) -> Optional[Job]:
        with self._lock:
            return self._jobs.get(job_id)

    def update(self, job_id: str, **kwargs):
        with self._lock:
            job = self._jobs.get(job_id)
            if job:
                for k, v in kwargs.items():
                    setattr(job, k, v)

    def cleanup_expired(self):
        now = time.time()
        with self._lock:
            expired = [
                j for j in self._jobs.values()
                if now - j.created_at > config.JOB_TTL_SECONDS
            ]
            for job in expired:
                if job.filepath:
                    try:
                        import os
                        if os.path.exists(job.filepath):
                            os.remove(job.filepath)
                    except OSError:
                        pass
                del self._jobs[job.id]


store = JobStore()


def _cleanup_loop():
    while True:
        time.sleep(600)
        store.cleanup_expired()


def start_cleanup_thread():
    t = threading.Thread(target=_cleanup_loop, daemon=True)
    t.start()
