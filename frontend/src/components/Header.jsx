import { useLang } from '../i18n'

function BrandMark() {
  return (
    <svg className="bf-brand-mark" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="2" y="2" width="36" height="36" rx="9" fill="#1D2025" stroke="#34393F" />
      <path d="M11 26L20 10L29 26" stroke="#4FA8C9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M20 10L23 22H17L20 10Z" fill="#FF6B35" />
      <circle cx="20" cy="29" r="2" fill="#FF6B35" />
    </svg>
  )
}

export default function Header() {
  const { lang, setLang } = useLang()
  return (
    <header className="bf-header">
      <div className="bf-brand">
        <BrandMark />
        <span className="bf-brand-name">BYTE<span className="accent">FORGE</span></span>
      </div>
      <div className="lang-switch">
        <button className={lang === 'vi' ? 'active' : ''} onClick={() => setLang('vi')}>VN</button>
        <button className={lang === 'en' ? 'active' : ''} onClick={() => setLang('en')}>EN</button>
      </div>
    </header>
  )
}
