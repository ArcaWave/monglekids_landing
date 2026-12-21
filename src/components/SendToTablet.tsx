/**
 * src/components/SendToTablet.tsx — 휴대폰에서 본 방문자를 태블릿으로 건너가게 하는 카드
 *
 * 광고는 대부분 휴대폰(인스타그램 등)에서 보는데 앱은 태블릿용이다(iOS 는 아이패드 전용 — 아이폰에서는 못 깐다).
 * 그래서 휴대폰에서는 스토어 단추 대신 설치 주소(/get)를 태블릿으로 넘기게 한다(2026-12-20 Josh):
 *   · 공유 — 기기의 공유 창(에어드롭 · 카카오톡 나에게 · 메시지 · 메일). 공유 창이 없는 브라우저에서는 숨긴다
 *   · 링크 복사
 *   · QR — 태블릿 카메라로 휴대폰 화면을 찍는다
 *   · 그래도 안 되면 스토어에서 이름으로 검색
 * 아무것도 서버로 보내지 않는다(이메일 · 전화번호를 받지 않는다). 주소에는 광고의 캠페인 이름만 이어 붙는다(src/lib/storeLinks.ts).
 */
import { useEffect, useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";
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
      <p className="font-display text-[17px] font-bold leading-snug text-ink-900">{g.title}</p>
      <p className="mt-1.5 text-[14px] leading-[1.6] text-ink-600">{g.sub}</p>

      <div className="mt-4 flex flex-wrap gap-2.5">
        {canShare && (
          <button
            type="button"
            onClick={share}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-grape-700 px-5 py-3 text-[15px] font-semibold text-white transition hover:bg-grape-800 clay-shadow-sm"
          >
            <Share2 className="h-4 w-4" aria-hidden /> {g.share}
          </button>
        )}
        <button
          type="button"
          onClick={copy}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-[15px] font-semibold text-ink-800 ring-1 ring-grape-100 transition hover:bg-grape-50"
        >
          {copied ? <Check className="h-4 w-4 text-grape-700" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
          <span aria-live="polite">{copied ? g.copied : g.copy}</span>
        </button>
      </div>

      <div className="mt-4 flex items-center gap-3.5">
        <div className="flex-none rounded-2xl bg-white p-2 ring-1 ring-grape-100">
          <QRCodeSVG value={url} size={92} title={g.qrAlt} fgColor="#3a2a22" bgColor="#ffffff" />
        </div>
        <p className="text-[13.5px] leading-[1.6] text-ink-600">{g.qr}</p>
      </div>

      <p className="mt-3.5 text-[13px] leading-[1.6] text-ink-500">{g.search}</p>
    </div>
  );
}
