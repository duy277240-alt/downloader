import { useEffect, useRef, useState } from 'react'
import { LangContext, useLangProvider, useLang } from './i18n'
import { getMeta, fetchInfo, startDownload, getJobStatus } from './api'
import Header from './components/Header'
import Footer from './components/Footer'
import ResultPanel from './components/ResultPanel'
import OptionsPanel from './components/OptionsPanel'
import CookieUpload from './components/CookieUpload'
import ProgressPanel from './components/ProgressPanel'

const PLATFORMS = [
  'YouTube', 'TikTok', 'Douyin', 'Bilibili', 'X / Twitter',
  'Facebook', 'Instagram', 'Threads',
]

function MainApp() {
  const { t } = useLang()
  const [meta, setMeta] = useState(null)
  const [url, setUrl] = useState('')
  const [info, setInfo] = useState(null)
  const [selectedIds, setSelectedIds] = useState([])
  const [cookieId, setCookieId] = useState(null)
  const [fetching, setFetching] = useState(false)
  const [error, setError] = useState(null)

  const [audioOnly, setAudioOnly] = useState(false)
  const [qualityId, setQualityId] = useState('best')
  const [container, setContainer] = useState('mp4')

  const [job, setJob] = useState(null)
  const pollRef = useRef(null)

  useEffect(() => {
    getMeta().then(setMeta).catch(() => {})
  }, [])

  useEffect(() => {
    if (meta) setContainer(audioOnly ? meta.audio_containers[0] : meta.video_containers[0])
  }, [audioOnly, meta])

  useEffect(() => () => clearInterval(pollRef.current), [])

  async function handleFetchInfo() {
    if (!url.trim()) {
      setError(t('urlRequired'))
      return
    }
    setError(null)
    setFetching(true)
    setInfo(null)
    setJob(null)
    try {
      const result = await fetchInfo(url.trim(), cookieId)
      setInfo(result)
      if (result.type === 'playlist') {
        setSelectedIds(result.entries.map((e) => e.id).filter(Boolean))
      }
    } catch (err) {
      const msg = err.message || t('genericError')
      const hint = /unsupported url/i.test(msg) ? ` ${t('unsupportedUrlHint')}` : ''
      setError(msg + hint)
    } finally {
      setFetching(false)
    }
  }

  async function handleDownload() {
    setError(null)
    try {
      const payload = {
        url: url.trim(),
        audio_only: audioOnly,
        quality_id: qualityId,
        container,
        cookie_id: cookieId,
        entry_ids: info.type === 'playlist' ? selectedIds : null,
      }
      const res = await startDownload(payload)
      setJob({ id: res.job_id, status: 'queued', progress: 0 })
      pollRef.current = setInterval(async () => {
        try {
          const status = await getJobStatus(res.job_id)
          setJob({ id: res.job_id, ...status })
          if (status.status === 'done' || status.status === 'error') {
            clearInterval(pollRef.current)
          }
        } catch (_) {
          clearInterval(pollRef.current)
        }
      }, 1200)
    } catch (err) {
      setError(err.message || t('genericError'))
    }
  }

  function resetAll() {
    clearInterval(pollRef.current)
    setJob(null)
    setInfo(null)
    setUrl('')
    setError(null)
  }

  return (
    <div className="app-shell">
      <Header />
      <main className="bf-main">
        <div className="bf-hero">
          <h1>{t('tagline')}</h1>
          <div className="platform-strip">
            {PLATFORMS.map((p) => (
              <span className="platform-tag" key={p}>{p}</span>
            ))}
          </div>
          <p className="youtube-notice">{t('youtubeNotice')}</p>
        </div>

        <div className="workbench">
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !fetching && handleFetchInfo()}
            placeholder={t('urlPlaceholder')}
          />
          <button className="btn btn-ember" onClick={handleFetchInfo} disabled={fetching}>
            {fetching ? t('fetching') : t('fetchBtn')}
          </button>
        </div>
        {error && !info && <div className="error-msg">{error}</div>}

        <div className="result-card" style={{ marginTop: 18 }}>
          <CookieUpload cookieId={cookieId} onCookieId={setCookieId} />
        </div>

        {info && meta && (
          <div className="result-card">
            <ResultPanel info={info} selectedIds={selectedIds} setSelectedIds={setSelectedIds} />
            <OptionsPanel
              meta={meta}
              audioOnly={audioOnly}
              setAudioOnly={setAudioOnly}
              qualityId={qualityId}
              setQualityId={setQualityId}
              container={container}
              setContainer={setContainer}
            />

            {!job && (
              <div className="action-panel">
                <button
                  className="btn btn-ember"
                  onClick={handleDownload}
                  disabled={info.type === 'playlist' && selectedIds.length === 0}
                >
                  {t('downloadBtn')}
                </button>
                {error && <div className="error-msg">{error}</div>}
              </div>
            )}
            <ProgressPanel job={job} onReset={resetAll} />
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}

export default function App() {
  const langCtx = useLangProvider()
  return (
    <LangContext.Provider value={langCtx}>
      <MainApp />
    </LangContext.Provider>
  )
}
