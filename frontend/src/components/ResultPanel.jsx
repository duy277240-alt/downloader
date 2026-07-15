import { useLang } from '../i18n'
import { formatDuration } from '../utils'

export default function ResultPanel({ info, selectedIds, setSelectedIds }) {
  const { t } = useLang()

  if (info.type === 'video') {
    return (
      <div className="result-head">
        {info.thumbnail && <img className="result-thumb" src={info.thumbnail} alt="" />}
        <div className="result-info">
          <h3>{info.title}</h3>
          <div className="result-meta">
            {info.uploader && <span>{info.uploader}</span>}
            {info.duration != null && <span>{t('duration')}: {formatDuration(info.duration)}</span>}
          </div>
        </div>
      </div>
    )
  }

  // playlist / channel
  const allIds = info.entries.map((e) => e.id).filter(Boolean)
  const allSelected = selectedIds.length === allIds.length

  function toggleAll() {
    setSelectedIds(allSelected ? [] : allIds)
  }

  function toggleOne(id) {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  return (
    <>
      <div className="result-head">
        <div className="result-info">
          <h3>{info.title}</h3>
          <div className="result-meta">
            <span>{t('playlistTitle')}</span>
            <span>{info.entry_count} {t('entries')}</span>
          </div>
        </div>
      </div>
      <div className="playlist-toolbar">
        <span>{selectedIds.length} {t('itemsSelected')}</span>
        <button onClick={toggleAll}>{allSelected ? t('deselectAll') : t('selectAll')}</button>
      </div>
      <div className="playlist-list">
        {info.entries.map((e, i) => (
          <label className="playlist-item" key={e.id || i}>
            <input
              type="checkbox"
              checked={selectedIds.includes(e.id)}
              onChange={() => toggleOne(e.id)}
            />
            <span className="idx">{i + 1}</span>
            <span className="title">{e.title}</span>
            {e.duration != null && <span className="dur">{formatDuration(e.duration)}</span>}
          </label>
        ))}
      </div>
    </>
  )
}
