import { useLang } from '../i18n'
import { jobFileUrl } from '../api'

const STATUS_LABEL_KEY = {
  queued: 'queued',
  downloading: 'downloading',
  processing: 'processing',
  done: 'done',
  error: 'error',
}

export default function ProgressPanel({ job, onReset }) {
  const { t } = useLang()
  if (!job) return null

  const dotClass = job.status === 'done' ? 'done' : job.status === 'error' ? 'error' : ''

  return (
    <div className="action-panel">
      <div className="status-line">
        <span className={`status-dot ${dotClass}`} />
        <span>{t(STATUS_LABEL_KEY[job.status] || job.status)}</span>
      </div>

      {(job.status === 'downloading' || job.status === 'processing') && (
        <>
          <div className="forge-gauge">
            <div className="forge-gauge-fill" style={{ width: `${job.progress || 5}%` }} />
          </div>
          <div className="progress-row">
            <span>{job.progress?.toFixed ? job.progress.toFixed(1) : job.progress}%</span>
            <span>{job.speed || ''} {job.eta ? `· ETA ${job.eta}s` : ''}</span>
          </div>
        </>
      )}

      {job.status === 'error' && (
        <>
          <div className="error-msg">{job.error}</div>
          <button className="btn btn-ghost" onClick={onReset}>{t('tryAgain')}</button>
        </>
      )}

      {job.status === 'done' && (
        <div style={{ display: 'flex', gap: 10 }}>
          <a className="btn btn-ember" href={jobFileUrl(job.id)} download>
            {t('getFile')}
          </a>
          <button className="btn btn-ghost" onClick={onReset}>{t('newDownload')}</button>
        </div>
      )}
    </div>
  )
}
