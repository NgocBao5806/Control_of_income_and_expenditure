import { useEffect, useState } from 'react';
import { CheckCircle, DeviceMobile, DownloadSimple, Share } from '@phosphor-icons/react';

export function PwaInstallCard() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [installedNow, setInstalledNow] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;
    setIsStandalone(standalone);

    const ua = window.navigator.userAgent || '';
    const iosDevice = /iphone|ipad|ipod/i.test(ua);
    setIsIos(iosDevice);

    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const handleInstalled = () => {
      setInstalledNow(true);
      setDeferredPrompt(null);
      setIsStandalone(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setInstalledNow(true);
    }
    setDeferredPrompt(null);
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400">
            <DeviceMobile size={22} weight="duotone" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-sm font-bold text-slate-950 dark:text-white">
              Cài đặt ứng dụng lên điện thoại & máy tính (PWA)
            </h3>
            {isStandalone || installedNow ? (
              <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                <CheckCircle size={15} weight="fill" aria-hidden="true" />
                <span>Bạn đang mở ứng dụng ở chế độ App độc lập!</span>
              </p>
            ) : isIos ? (
              <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Trên <strong>iPhone / iPad (Safari)</strong>: bấm nút{' '}
                <Share size={13} weight="bold" className="inline -translate-y-0.5" aria-hidden="true" />{' '}
                <strong>Chia sẻ</strong> ở thanh dưới cùng → chọn{' '}
                <strong className="text-slate-700 dark:text-slate-200">Thêm vào MH chính (Add to Home Screen)</strong>.
              </p>
            ) : deferredPrompt ? (
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Trình duyệt đã sẵn sàng cài icon <strong>Thu Chi</strong> ra màn hình chính để mở nhanh 1 chạm như ứng dụng gốc.
              </p>
            ) : (
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Mở link ứng dụng trên Chrome (Android/PC) hoặc Safari (iPhone) rồi chọn{' '}
                <strong>Thêm vào màn hình chính / Cài đặt ứng dụng</strong> để dùng toàn màn hình.
              </p>
            )}
          </div>
        </div>

        {deferredPrompt && !isStandalone && (
          <button
            type="button"
            onClick={handleInstallClick}
            className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-blue-700 px-4 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            <DownloadSimple size={16} weight="bold" aria-hidden="true" />
            <span>Cài ứng dụng ngay</span>
          </button>
        )}
      </div>
    </section>
  );
}
