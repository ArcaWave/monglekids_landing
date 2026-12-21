/**
 * /get — 설치 안내. 휴대폰에서 태블릿으로 넘긴 주소(공유 · 복사 · QR)가 여기로 온다.
 *
 *   아이패드 · 안드로이드 태블릿 → 그 기기의 스토어로 바로 보낸다(안 열리면 단추)
 *   아이폰                     → '태블릿으로 보내기' 카드
 *   안드로이드 휴대폰            → 같은 카드 + 이 휴대폰에 설치(Google Play)
 *   PC · 붙기 전                → 큰 QR + 두 스토어 단추
 * 주소의 c(광고 캠페인 이름)는 스토어 주소까지 이어 붙는다 — src/lib/storeLinks.ts.
 * (2026-12-20 Josh — "광고는 인스타 등으로, 설치는 아이패드나 다른 태블릿에서 직접")
 */
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import SEO from "../components/SEO";
import StoreBadges from "../components/StoreBadges";
import SendToTablet from "../components/SendToTablet";
import { useLang } from "../i18n/LanguageContext";
import { useDevice } from "../lib/device";
import { appStoreUrl, playStoreUrl } from "../lib/storeLinks";
import type { Store } from "../lib/metaPixel";

export default function GetPage() {
  const { t, lang } = useLang();
  const g = t.getApp;
  const device = useDevice();
  const [store, setStore] = useState<Store | null>(null);
  const sent = useRef(false);
  const onPhone = device === "iphone" || device === "android-phone";

  // 태블릿이면 그 기기의 스토어로 — 한 번만
  useEffect(() => {
    if (sent.current) return;
    const to: Store | null = device === "ipad" ? "appstore" : device === "android-tablet" ? "googleplay" : null;
    if (!to) return;
    sent.current = true;
    setStore(to);
    window.location.replace(to === "appstore" ? appStoreUrl(lang) : playStoreUrl());
  }, [device, lang]);

  return (
    <div className="relative min-h-screen overflow-x-clip bg-cream-50 text-ink-800">
      <SEO
        title={`${g.pageTitle} · ${t.logo.primary}`}
        description={g.pageSub}
        path="/get"
        noindex
      />
      <Header />

      <main className="container-page flex min-h-[60vh] max-w-xl flex-col items-center py-14 text-center md:py-20">
        <img
          src="/brand/moongi.png"
          alt=""
          aria-hidden
          draggable={false}
          className="h-20 w-20 select-none object-contain"
        />
        <h1 className="mt-5 text-[26px] font-bold leading-snug text-ink-900 sm:text-[30px]">{g.pageTitle}</h1>
        {/* 휴대폰에서는 카드가 같은 말을 크게 하므로 한 줄 안내를 겹쳐 쓰지 않는다 */}
        {!onPhone && (
          <p className="mt-2 text-[15px] leading-relaxed text-ink-600">{store ? g.redirecting : g.pageSub}</p>
        )}

        <div className="mt-8 flex w-full flex-col items-center gap-6">
          {store ? (
            <StoreBadges place="get" only={store} className="justify-center" />
          ) : onPhone ? (
            <>
              <SendToTablet place="get" />
              {device === "android-phone" && (
                <div className="flex flex-col items-center gap-2.5">
                  <p className="text-[13.5px] text-ink-600">{g.hereToo}</p>
                  <StoreBadges place="get" only="googleplay" className="justify-center" />
                </div>
              )}
            </>
          ) : (
            <>
              <SendToTablet place="get" qrOnly />
              <StoreBadges place="get" className="justify-center" />
              <p className="text-[13px] text-ink-500">{g.tabletOnly}</p>
            </>
          )}
        </div>

        <Link
          to="/"
          className="font-display mt-10 inline-flex items-center gap-1.5 text-[13px] font-semibold text-grape-700 transition hover:text-grape-800"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> {t.nav.home}
        </Link>
      </main>

      <Footer />
    </div>
  );
}
