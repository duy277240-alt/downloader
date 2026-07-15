import { useLang } from '../i18n'

export default function OptionsPanel({
  meta,
  audioOnly,
  setAudioOnly,
  qualityId,
  setQualityId,
  container,
  setContainer,
}) {
  const { t } = useLang()
  const containers = audioOnly ? meta.audio_containers : meta.video_containers

  return (
    <div className="options-panel">
      <h4>{t('optionsTitle')}</h4>
      <div className="option-row">
        <div className="pill-toggle">
          <button className={!audioOnly ? 'active' : ''} onClick={() => setAudioOnly(false)}>
            {t('typeVideo')}
          </button>
          <button className={audioOnly ? 'active' : ''} onClick={() => setAudioOnly(true)}>
            {t('typeAudio')}
          </button>
        </div>
      </div>
      <div className="option-row">
        {!audioOnly && (
          <div>
            <select className="bf-select" value={qualityId} onChange={(e) => setQualityId(e.target.value)}>
              {meta.video_qualities.map((q) => (
                <option key={q.id} value={q.id}>
                  {q.label}
                </option>
              ))}
            </select>
          </div>
        )}
        <div>
          <select className="bf-select" value={container} onChange={(e) => setContainer(e.target.value)}>
            {containers.map((c) => (
              <option key={c} value={c}>
                {c.toUpperCase()}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  )
}
