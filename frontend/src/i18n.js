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
    cookieDesc: 'Dùng khi video riêng tư, giới hạn độ tuổi, yêu cầu đăng nhập — hoặc khi nền tảng báo lỗi "xác minh không phải bot" do server chạy trên cloud. Nên tải cookie lên trước khi bấm Phân tích.',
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
    duration: 'Thời lượng',
    entries: 'video',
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
    cookieDesc: 'Use this for private, age-restricted, or login-required content — or when the platform reports a "not a bot" verification error because the server runs on a cloud IP. Upload cookies before clicking Analyze.',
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
    duration: 'Duration',
    entries: 'videos',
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
