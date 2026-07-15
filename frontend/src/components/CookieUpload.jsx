import { useState } from 'react'
import { useLang } from '../i18n'
import { uploadCookie } from '../api'

export default function CookieUpload({ cookieId, onCookieId }) {
  const { t } = useLang()
  const [showHelp, setShowHelp] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState(null)

  async function handleFile(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setError(null)
    try {
      const res = await uploadCookie(file)
      onCookieId(res.cookie_id)
    } catch (err) {
      setError(err.message)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="cookie-panel">
      <div className="cookie-header">
        <h4>{t('cookieTitle')}</h4>
        <button className="btn btn-ghost" style={{ padding: '5px 12px', fontSize: 12 }} onClick={() => setShowHelp((s) => !s)}>
          {showHelp ? t('cookieHowClose') : t('cookieHow')}
        </button>
      </div>
      <p className="cookie-desc">{t('cookieDesc')}</p>
      <div className="cookie-controls">
        <label className="btn btn-ghost file-btn">
          {uploading ? t('fetching') : t('cookieUpload')}
          <input type="file" accept=".txt" onChange={handleFile} />
        </label>
        {cookieId && !uploading && <span className="cookie-status">✓ {t('cookieUploaded')}</span>}
      </div>
      {error && <div className="error-msg">{error}</div>}
      {showHelp && (
        <div className="cookie-howto">
          <div>{t('cookieStep1')}</div>
          <div>{t('cookieStep2')}</div>
          <div>{t('cookieStep3')}</div>
          <div>{t('cookieStep4')}</div>
        </div>
      )}
      <div className="cookie-warn">⚠ {t('cookieWarn')}</div>
    </div>
  )
}
