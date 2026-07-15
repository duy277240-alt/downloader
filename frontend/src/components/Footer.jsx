import { useLang } from '../i18n'
import { APP_VERSION } from '../version'

export default function Footer() {
  const { t } = useLang()
  return (
    <footer className="bf-footer">
      {t('footerProduct')} <span className="studio">BYTEFORGE STUDIO</span>
      <span className="version">{APP_VERSION}</span>
    </footer>
  )
}
