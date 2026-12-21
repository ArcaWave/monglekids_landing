/**
 * src/components/SendToTablet.tsx — 휴대폰에서 본 방문자를 태블릿으로 건너가게 하는 카드
 *
 * 광고는 대부분 휴대폰(인스타그램 등)에서 보는데 앱은 태블릿용이다(iOS 는 아이패드 전용 — 아이폰에서는 못 깐다).
 * 그래서 휴대폰에서는 스토어 단추 대신 이 카드를 보여 준다(2026-12-20 Josh):
 *   · 가장 크게 — "태블릿에서 '몽글키즈'를 검색하세요". 광고를 본 사람은 대개 그 자리에서 깔지 않고,
 *     알게 된 뒤 집에서 태블릿으로 직접 찾아 깐다(Josh "냉정하게 이렇게까지는 안 할 것 같고 … 집에서 따로 검색해서")
 *   · 작게 — 지금 바로 넘기고 싶은 사람용: QR(태블릿 카메라로 찍기) · 공유 창(없는 브라우저에서는 숨김) · 링크 복사
 * 아무것도 서버로 보내지 않는다(이메일 · 전화번호를 받지 않는다). 주소에는 광고의 캠페인 이름만 이어 붙는다(src/lib/storeLinks.ts).
 */
import { useEffect, useState } from "react";
import { Check, Copy, Search, Share2 } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useLang } from "../i18n/LanguageContext";
import { SITE } from "../seo/site";
import { tabletLink } from "../lib/storeLinks";
import { trackSendToTablet } from "../lib/metaPixel";

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // 앱 안 브라우저 등 clipboard 를 못 쓰는 곳 — 옛 방식으로 한 번 더
    try {
      const el = document.createElement("textarea");
      el.value = text;
      el.setAttribute("readonly", "");
      el.style.position = "fixed";
      el.style.opacity = "0";
      document.body.appendChild(el);
      el.select();
      const ok = document.execCommand("copy");
      el.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

export default function SendToTablet({
  place,
  className = "",
  qrOnly = false,
}: {
  /** 카드가 놓인 곳 — 광고 성과 측정이 가르는 이름 */
  place: string;
  className?: string;
  /** PC 용: 단추 없이 큰 QR 만 */
  qrOnly?: boolean;
}) {
  const { t } = useLang();
  const g = t.getApp;
  // 미리 만든 화면과 같게 기본 주소로 시작하고, 붙은 뒤 캠페인 이름을 이어 붙인다
  const [url, setUrl] = useState(() => new URL("/get", SITE.url).toString());
  const [canShare, setCanShare] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setUrl(tabletLink());
    setCanShare(typeof navigator.share === "function");
  }, []);

  const share = async () => {
    try {
      await navigator.share({ title: t.logo.primary, text: g.shareText, url });
      trackSendToTablet("share", place);
    } catch {
      // 공유 창을 그냥 닫음
    }
  };

  const copy = async () => {
    if (!(await copyText(url))) return;
    setCopied(true);
    trackSendToTablet("copy", place);
    window.setTimeout(() => setCopied(false), 2500);
  };

  if (qrOnly) {
    return (
      <div className={`flex flex-col items-center gap-3 ${className}`}>
        <div className="rounded-3xl bg-white p-4 ring-1 ring-grape-100 clay-shadow-sm">
          <QRCodeSVG value={url} size={176} title={g.qrAlt} fgColor="#3a2a22" bgColor="#ffffff" />
        </div>
        <p className="max-w-xs text-center text-[14px] leading-[1.6] text-ink-600">{g.desktopHint}</p>
      </div>
    );
  }

  return (
    <div
      className={`w-full max-w-md rounded-3xl bg-white/90 p-5 text-left ring-1 ring-grape-100 clay-shadow-sm ${className}`}
    >
      {/* 가장 크게: 태블릿에서 이름으로 검색 — 광고를 본 사람은 대개 나중에 태블릿에서 직접 찾아 깐다 */}
      <p className="font-display text-[19px] font-bold leading-snug text-ink-900">{g.title}</p>
      <div
        aria-hidden
        className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-2xl bg-cream-50 px-4 py-3.5 ring-1 ring-grape-100"
      >
        <Search className="h-5 w-5 flex-none text-ink-400" />
        <span className="text-[19px] font-bold tracking-tight text-ink-900">{g.searchWord}</span>
        <span className="ml-auto text-[12.5px] font-medium text-ink-500">{g.searchWhere}</span>
      </div>
      <p className="mt-3 text-[14px] leading-[1.6] text-ink-600">{g.sub}</p>

      {/* 작게: 지금 바로 태블릿으로 넘기고 싶은 사람용 */}
      <div className="mt-4 border-t border-grape-100/70 pt-3.5">
        <p className="text-[13px] font-semibold text-ink-700">{g.sendTitle}</p>
        <div className="mt-2.5 flex items-center gap-3.5">
          <div className="flex-none rounded-xl bg-white p-1.5 ring-1 ring-grape-100">
            <QRCodeSVG value={url} size={84} title={g.qrAlt} fgColor="#3a2a22" bgColor="#ffffff" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap gap-2">
              {canShare && (
                <button
                  type="button"
                  onClick={share}
                  className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-[13.5px] font-semibold text-ink-800 ring-1 ring-grape-100 transition hover:bg-grape-50"
                >
                  <Share2 className="h-3.5 w-3.5" aria-hidden /> {g.share}
                </button>
              )}
              <button
                type="button"
                onClick={copy}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-[13.5px] font-semibold text-ink-800 ring-1 ring-grape-100 transition hover:bg-grape-50"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-grape-700" aria-hidden />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden />
                )}
                <span aria-live="polite">{copied ? g.copied : g.copy}</span>
              </button>
            </div>
            <p className="mt-2 text-[12.5px] leading-[1.5] text-ink-500">{g.qr}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
