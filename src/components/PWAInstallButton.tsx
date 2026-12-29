import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, MoreVertical, PlusSquare, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

const DISMISS_BANNER_KEY = 'lexicontext_pwa_banner_dismissed_v1';

interface PWAInstallButtonProps {
  variant?: 'header' | 'mobile-banner';
}

export function PWAInstallButton({ variant = 'header' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(DISMISS_BANNER_KEY) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!showGuide) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGuide(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [showGuide]);

  // Automatically suppress when already running as an installed standalone PWA
  if (isInstalled) {
    return null;
  }

  async function handleActionClick() {
    if (isInstallable) {
      const accepted = await install();
      if (!accepted) return;
      return;
    }
    setShowGuide(true);
  }

  function handleDismissBanner() {
    setBannerDismissed(true);
    try {
      sessionStorage.setItem(DISMISS_BANNER_KEY, '1');
    } catch {
      // Ignore storage errors
    }
  }

  const guideModal =
    showGuide && typeof document !== 'undefined'
      ? createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Hướng dẫn cài đặt LexiContext"
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/45 backdrop-blur-[2px] p-4 overflow-y-auto"
            onClick={() => setShowGuide(false)}
          >
            <div
              className="w-full max-w-sm max-h-[90vh] overflow-y-auto rounded-2xl bg-[#0F322D] border border-[#1E5B50] shadow-2xl p-5 sm:p-6 space-y-4 animate-popover-in my-auto"
              onClick={(e) => e.stopPropagation()}
            >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src="/apple-touch-icon.png"
              alt="Biểu tượng LexiContext"
              className="w-12 h-12 rounded-2xl border border-[#1E5B50] shadow-sm shrink-0"
            />
            <div>
              <h3 className="text-base font-semibold text-[#F0FDFA]">
                Cài LexiContext × Deku ra màn hình chính
              </h3>
              <p className="text-xs text-[#7DB8AD] mt-0.5">
                Mở toàn màn hình mượt như app thật
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowGuide(false)}
            aria-label="Đóng hướng dẫn"
            className="text-[#639F94] hover:text-[#BFE6DF] p-1 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3 text-xs text-[#9AD1C7] leading-relaxed">
          {/* iOS Safari Steps */}
          <div
            className={`rounded-xl p-3.5 border ${
              isIOS
                ? 'bg-[#123E37] border-[#2DD4BF]/40'
                : 'bg-[#0A2420] border-[#1E5A50]'
            }`}
          >
            <div className="font-semibold text-[#F0FDFA] mb-1.5">
              Trên iPhone / iPad (trình duyệt Safari)
            </div>
            <ol className="space-y-1.5 list-decimal list-inside">
              <li>
                Mở trang web bằng <strong>Safari</strong>, sau đó nhấn biểu tượng{' '}
                <span className="inline-flex items-center gap-1 font-semibold text-[#34D399]">
                  <Share className="w-3.5 h-3.5 inline" /> Chia sẻ
                </span>{' '}
                ở thanh công cụ bên dưới.
              </li>
              <li>
                Kéo xuống chọn{' '}
                <span className="inline-flex items-center gap-1 font-semibold text-[#F0FDFA]">
                  <PlusSquare className="w-3.5 h-3.5 inline" /> Thêm vào MH chính
                </span>{' '}
                (Add to Home Screen) rồi bấm <strong>Thêm</strong>.
              </li>
            </ol>
          </div>

          {/* Android Chrome Steps */}
          <div
            className={`rounded-xl p-3.5 border ${
              !isIOS
                ? 'bg-[#123E37] border-[#2DD4BF]/40'
                : 'bg-[#0A2420] border-[#1E5A50]'
            }`}
          >
            <div className="font-semibold text-[#F0FDFA] mb-1.5">
              Trên điện thoại Android (trình duyệt Chrome)
            </div>
            <ol className="space-y-1.5 list-decimal list-inside">
              <li>
                Mở trang web bằng <strong>Chrome</strong>, nhấn biểu tượng{' '}
                <span className="inline-flex items-center gap-0.5 font-semibold text-[#34D399]">
                  <MoreVertical className="w-3.5 h-3.5 inline" /> 3 chấm
                </span>{' '}
                ở góc trên bên phải.
              </li>
              <li>
                Chọn <strong>Cài đặt ứng dụng</strong> hoặc{' '}
                <strong>Thêm vào màn hình chính</strong> rồi xác nhận.
              </li>
            </ol>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowGuide(false)}
          className="w-full py-2.5 text-xs font-semibold text-white bg-[#059669] hover:bg-[#10B981] rounded-xl shadow-[0_3px_0_0_#042F25] active:translate-y-0.5 transition-all cursor-pointer"
        >
          Đã hiểu
        </button>
            </div>
          </div>,
          document.body,
        )
      : null;

  if (variant === 'mobile-banner') {
    if (bannerDismissed) return null;
    return (
      <>
        <div className="md:hidden mb-4 flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-2xl bg-[#0F322D] border border-[#1E5B50] shadow-[0_2px_10px_-4px_rgba(68,53,39,0.06)]">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="/apple-touch-icon.png"
              alt="LexiContext"
              className="w-9 h-9 rounded-xl border border-[#1E5A50] shrink-0"
            />
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[#F0FDFA] truncate">
                Cài LexiContext × Deku ra màn hình chính
              </div>
              <div className="text-[11px] text-[#7DB8AD] truncate">
                Mở nhanh toàn màn hình như ứng dụng
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => void handleActionClick()}
              className="inline-flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#34D399] bg-[#123E37] hover:bg-[#185249] border border-[#2DD4BF]/35 rounded-xl whitespace-nowrap transition-colors cursor-pointer"
            >
              {isInstallable ? <Download className="w-3.5 h-3.5" /> : <Smartphone className="w-3.5 h-3.5" />}
              <span>Cài app</span>
            </button>
            <button
              type="button"
              onClick={handleDismissBanner}
              aria-label="Ẩn gợi ý cài đặt"
              className="p-1.5 text-[#639F94] hover:text-[#BFE6DF] rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        {guideModal}
      </>
    );
  }

  // Desktop / Tablet header button
  return (
    <>
      <button
        type="button"
        onClick={() => void handleActionClick()}
        title="Cài LexiContext ra màn hình chính điện thoại hoặc máy tính"
        className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#BFE6DF] hover:text-[#34D399] bg-[#0F322D] hover:bg-[#13463E]/80 border border-[#23695D] hover:border-[#2DD4BF]/55 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        {isInstallable ? (
          <Download className="w-3.5 h-3.5 text-[#34D399]" />
        ) : (
          <Smartphone className="w-3.5 h-3.5 text-[#34D399]" />
        )}
        <span>Cài app</span>
      </button>
      {guideModal}
    </>
  );
}
