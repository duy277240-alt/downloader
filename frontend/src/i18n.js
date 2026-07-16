import { createContext, useContext, useState, useCallback } from 'react'

export const dict = {
  vi: {
    tagline: 'Nung chảy mọi đường dẫn, rèn thành file của bạn',
    urlPlaceholder: 'Dán đường dẫn video, audio, playlist hoặc kênh...',
    fetchBtn: 'Phân tích',
    fetching: 'Đang phân tích...',
    optionsTitle: 'Tuỳ chọn tải xuống',
    typeVideo: 'Video',
    typeAudio: 'Chỉ lấy âm thanh',
    qualityLabel: 'Chất lượng',
    formatLabel: 'Định dạng file',
    cookieTitle: 'Cookie đăng nhập (không bắt buộc)',
    cookieDesc: 'Dùng khi video riêng tư, giới hạn độ tuổi, yêu cầu đăng nhập — hoặc khi nền tảng báo lỗi "xác minh không phải bot" do server chạy trên cloud. Lưu ý: cookie theo từng domain — phải export đúng cookie của nền tảng bạn đang tải (vd: đang tải Douyin thì export cookie từ douyin.com, không dùng cookie YouTube). Nên tải cookie lên trước khi bấm Phân tích.',
    cookieUpload: 'Tải lên file cookies.txt',
    cookieUploaded: 'Đã tải lên cookie',
    cookieHow: 'Hướng dẫn lấy cookie',
    cookieHowClose: 'Ẩn hướng dẫn',
    cookieStep1: '1. Cài tiện ích trình duyệt "Get cookies.txt LOCALLY" (Chrome/Edge/Firefox).',
    cookieStep2: '2. Đăng nhập vào nền tảng (YouTube, TikTok, Facebook...) trên trình duyệt đó.',
    cookieStep3: '3. Mở tiện ích ngay tại trang bạn muốn tải, bấm "Export" để tải file cookies.txt.',
    cookieStep4: '4. Tải file cookies.txt đó lên tại đây trước khi bấm "Tải xuống".',
    cookieWarn: 'Không chia sẻ file cookie của bạn cho người khác — nó có thể dùng để đăng nhập vào tài khoản của bạn.',
    downloadBtn: 'Tải xuống',
    selectAll: 'Chọn tất cả',
    deselectAll: 'Bỏ chọn tất cả',
    itemsSelected: 'mục đã chọn',
    playlistTitle: 'Danh sách phát / Kênh',
    queued: 'Đang xếp hàng...',
    downloading: 'Đang tải',
    processing: 'Đang xử lý (ghép/định dạng lại)...',
    done: 'Hoàn tất',
    error: 'Lỗi',
    getFile: 'Lấy file về máy',
    newDownload: 'Tải mục khác',
    tryAgain: 'Thử lại',
    footerProduct: 'Sản phẩm của',
    urlRequired: 'Vui lòng nhập đường dẫn.',
    genericError: 'Có lỗi xảy ra, vui lòng thử lại.',
    unsupportedUrlHint: 'Có vẻ đây là link trang kênh/cá nhân chứ không phải link 1 video cụ thể. Một số nền tảng (như Douyin) chỉ hỗ trợ tải từng video riêng lẻ — hãy mở video đó lên và copy đúng link video.',
    duration: 'Thời lượng',
    entries: 'video',
  youtubeNotice: 'Lưu ý: YouTube gần đây siết chặt chống bot, đôi khi báo lỗi định dạng dù đã có cookie. Douyin cũng đang gặp vấn đề tương tự (lỗi "cần cookie tươi" dù cookie hợp lệ) — đây là vấn đề chung của công cụ tải video hiện nay ở tầng thư viện lõi, không phải lỗi riêng của web này. Các nền tảng khác (TikTok, Facebook, Instagram...) thường ổn định hơn.',
  },
  en: {
    tagline: 'Melt any link, forge it into your file',
    urlPlaceholder: 'Paste a video, audio, playlist or channel URL...',
    fetchBtn: 'Analyze',
    fetching: 'Analyzing...',
    optionsTitle: 'Download options',
    typeVideo: 'Video',
    typeAudio: 'Audio only',
    qualityLabel: 'Quality',
    formatLabel: 'File format',
    cookieTitle: 'Login cookies (optional)',
    cookieDesc: "Use this for private, age-restricted, or login-required content — or when the platform reports a \"not a bot\" verification error because the server runs on a cloud IP. Note: cookies are domain-specific — export cookies from the exact platform you're downloading from (e.g. downloading Douyin needs cookies exported from douyin.com, not YouTube). Upload cookies before clicking Analyze.",
    cookieUpload: 'Upload cookies.txt file',
    cookieUploaded: 'Cookie file uploaded',
    cookieHow: 'How to get cookies',
    cookieHowClose: 'Hide instructions',
    cookieStep1: '1. Install a "Get cookies.txt LOCALLY" browser extension (Chrome/Edge/Firefox).',
    cookieStep2: '2. Log in to the platform (YouTube, TikTok, Facebook...) in that browser.',
    cookieStep3: '3. Open the extension on the page you want, click "Export" to download cookies.txt.',
    cookieStep4: '4. Upload that cookies.txt file here before clicking "Download".',
    cookieWarn: "Don't share your cookie file with anyone — it can be used to log into your account.",
    downloadBtn: 'Download',
    selectAll: 'Select all',
    deselectAll: 'Deselect all',
    itemsSelected: 'items selected',
    playlistTitle: 'Playlist / Channel',
    queued: 'Queued...',
    downloading: 'Downloading',
    processing: 'Processing (merging/converting)...',
    done: 'Done',
    error: 'Error',
    getFile: 'Get file',
    newDownload: 'Download another',
    tryAgain: 'Try again',
    footerProduct: 'A product of',
    urlRequired: 'Please enter a URL.',
    genericError: 'Something went wrong, please try again.',
    unsupportedUrlHint: "This looks like a channel/profile page link rather than a specific video link. Some platforms (like Douyin) only support downloading individual videos — open that video and copy its direct video link instead.",
    duration: 'Duration',
    entries: 'videos',
    youtubeNotice: "Note: YouTube has recently tightened its anti-bot measures, sometimes reporting a format error even with valid cookies. Douyin has a similar ongoing issue (\"fresh cookies needed\" even with valid cookies) — these are current core-library issues across video downloaders in general, not specific to this site. Other platforms (TikTok, Facebook, Instagram...) are usually more stable.",
  },
}

const LangContext = createContext(null)

export function useLangProvider() {
  const [lang, setLang] = useState(() => localStorage.getItem('bf_lang') || 'vi')

  const changeLang = useCallback((l) => {
    setLang(l)
    localStorage.setItem('bf_lang', l)
  }, [])

  const t = useCallback((key) => dict[lang]?.[key] ?? dict.vi[key] ?? key, [lang])

  return { lang, setLang: changeLang, t }
}

export { LangContext }

export function useLang() {
  const ctx = useContext(LangContext)
  if (!ctx) throw new Error('useLang must be used within LangContext.Provider')
  return ctx
}
