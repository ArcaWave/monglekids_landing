/**
 * src/lib/metaPixel.ts — 보호자용 안내 웹사이트의 광고 성과 측정 (Meta 픽셀)
 *
 * 앱은 키즈 카테고리라 광고 SDK 를 넣을 수 없다 — 광고 성과는 이 웹사이트에서만 잰다(2026-12-20 Josh).
 * 보내는 것은 넷뿐: 페이지 조회(PageView) · 스토어 단추 누름(StoreClick) · 태블릿으로 설치 주소 보내기(SendToTablet)
 * · 소식지 구독 완료(Lead).
 * 이메일 같은 입력 내용은 보내지 않는다(픽셀의 자동 수집 autoConfig 도 끈다).
 *
 * 켜지는 조건 — 하나라도 아니면 Meta 스크립트를 아예 싣지 않는다:
 *   · 픽셀 ID 가 있다 (SITE.ads.metaPixelId — 공개 값 · 비어 있으면 꺼짐)
 *   · 실제 사이트 주소다 (미리 보기 배포 · localhost 는 꺼짐 — 시험할 때만 VITE_META_PIXEL_ID 로 켠다)
 *   · 기기 시간대가 한국이다 (유럽은 사전 동의 창, 미국 일부 주는 '공유 거부' 길이 필요 — 해외에 광고를 낼 때 같이 만든다)
 *   · 브라우저가 추적 거부 신호(Do Not Track · Global Privacy Control)를 보내지 않는다
 *   · 방문자가 처리방침 페이지에서 끄지 않았다
 * 보내는 페이지 — 소개 페이지뿐(MEASURED). 가입 확인 · 수신 거부 · 계정 삭제 · 방침 · 약관에서는 보내지 않고,
 * 주소(또는 같은 사이트에서 온 앞 주소)에 인증 값 · 토큰이 붙어 있으면 어느 페이지든 보내지 않는다
 * — 픽셀은 주소를 통째로 보낸다.
 *
 * 처리방침 5.1 항이 이 파일의 동작을 그대로 적고 있다 — 여기를 바꾸면 방침(국문 · 영문)도 같이 고친다.
 */
import { SITE } from "../seo/site";

type Fbq = {
  (...args: unknown[]): void;
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  push: Fbq;
  loaded: boolean;
  version: string;
  disablePushState: boolean;
  allowDuplicatePageViews: boolean;
};

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
  interface Navigator {
    globalPrivacyControl?: boolean;
  }
}

export type Store = "appstore" | "googleplay";

/** 시험용 — 이 값으로 빌드하면 실제 사이트 주소가 아니어도 켜진다(나머지 조건은 그대로) */
const TEST_ID = String(import.meta.env.VITE_META_PIXEL_ID ?? "").trim();
const PIXEL_ID = TEST_ID || SITE.ads.metaPixelId;
const SITE_HOST = new URL(SITE.url).hostname;
const HOSTS = [SITE_HOST, SITE_HOST.replace(/^www\./, "")];
const OFF_KEY = "mk:ad-measure-off";

/** 광고 성과를 재는 페이지: 첫 화면 · 소개 · 교육 방식 · 자주 묻는 질문 · 소식 · 설치 안내(/get) */
const MEASURED = /^\/(?:about|method|faq|get|news(?:\/[^/]+)?)?\/?$/;
/** 주소에 붙어 있으면 보내지 않는 값 (가입 확인의 인증 값 · 수신 거부 토큰) */
const SECRET_KEYS = ["code", "token", "access_token", "refresh_token", "error", "error_code", "error_description"];

let offThisVisit = false;
const listeners = new Set<() => void>();

function carriesSecret(search: string, hash: string): boolean {
  const q = new URLSearchParams(search);
  const h = new URLSearchParams(hash.replace(/^#/, ""));
  return SECRET_KEYS.some((k) => q.has(k) || h.has(k)) || h.get("type") === "signup";
}

/** 같은 사이트의 토큰 붙은 주소에서 새로 열려 온 경우 — 픽셀은 앞 주소(referrer)도 보낸다 */
function cameFromSecret(): boolean {
  try {
    if (!document.referrer) return false;
    const from = new URL(document.referrer);
    return from.hostname === window.location.hostname && carriesSecret(from.search, from.hash);
  } catch {
    return false;
  }
}

function inKorea(): boolean {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone === "Asia/Seoul";
  } catch {
    return false;
  }
}

function refusedByBrowser(): boolean {
  const dnt = navigator.doNotTrack ?? (window as { doNotTrack?: string | null }).doNotTrack;
  return dnt === "1" || dnt === "yes" || navigator.globalPrivacyControl === true;
}

/** 방문자가 이 브라우저에서 측정을 껐는지 (처리방침 5.1 의 단추) */
export function adMeasureOff(): boolean {
  if (offThisVisit) return true;
  try {
    return window.localStorage.getItem(OFF_KEY) === "1";
  } catch {
    return false;
  }
}

function allowed(): boolean {
  if (typeof window === "undefined" || !PIXEL_ID) return false;
  if (!TEST_ID && !HOSTS.includes(window.location.hostname)) return false;
  return inKorea() && !refusedByBrowser() && !adMeasureOff();
}

/** Meta 의 기본 코드와 같은 일 — 처음 부를 때 스크립트를 싣고, 실리기 전의 호출은 줄 세운다 */
function pixel(): Fbq | null {
  if (!allowed()) return null;
  if (window.fbq) return window.fbq;
  const f = function (...args: unknown[]) {
    if (f.callMethod) f.callMethod(...args);
    else f.queue.push(args);
  } as Fbq;
  f.push = f;
  f.loaded = true;
  f.version = "2.0";
  f.queue = [];
  // 주소가 바뀔 때 저절로 PageView 를 보내지 않게 — 재는 페이지에서만 직접 보낸다.
  // 직접 보내는 두 번째부터의 PageView 를 픽셀이 '중복'으로 버리지 않게 같이 켠다(없으면 첫 페이지만 잡힌다).
  f.disablePushState = true;
  f.allowDuplicatePageViews = true;
  window.fbq = f;
  window._fbq = f;
  const s = document.createElement("script");
  s.async = true;
  s.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(s);
  // 단추 글 · 페이지 정보를 저절로 모아 보내는 기능을 끈다 — init 보다 앞에 둔다
  f("set", "autoConfig", false, PIXEL_ID);
  f("init", PIXEL_ID);
  return f;
}

function send(kind: "track" | "trackCustom", name: string, data?: Record<string, string>): void {
  if (typeof window === "undefined") return;
  const { pathname, search, hash } = window.location;
  if (!MEASURED.test(pathname) || carriesSecret(search, hash) || cameFromSecret()) return;
  const f = pixel();
  if (!f) return;
  if (data) f(kind, name, data);
  else f(kind, name);
}

/** 페이지 조회 — 주소가 바뀔 때마다 RootLayout 이 부른다 */
export function trackPageView(): void {
  send("track", "PageView");
}

/** 스토어 단추 누름 — place: 단추가 놓인 곳(hero · final · cta) */
export function trackStoreClick(store: Store, place: string): void {
  send("trackCustom", "StoreClick", { store, place });
}

/**
 * 태블릿으로 설치 주소 보내기 — 휴대폰에서 본 방문자가 공유(share) · 복사(copy)로 태블릿에 넘긴 것.
 * 휴대폰에서는 스토어 단추보다 이것이 설치에 가까운 신호다(아이폰에서는 깔 수 없다).
 */
export function trackSendToTablet(method: "share" | "copy", place: string): void {
  send("trackCustom", "SendToTablet", { method, place });
}

/** 소식지 구독 완료 — 이메일 등 입력 내용은 보내지 않는다 */
export function trackNewsletterSignup(): void {
  send("track", "Lead", { content_name: "newsletter" });
}

/** 처리방침 5.1 의 단추 — 이 브라우저에서 측정을 끄거나 다시 켠다. 끄면 Meta 쿠키도 지운다. */
export function setAdMeasureOff(off: boolean): void {
  offThisVisit = off;
  try {
    if (off) window.localStorage.setItem(OFF_KEY, "1");
    else window.localStorage.removeItem(OFF_KEY);
  } catch {
    // 저장소를 못 쓰는 브라우저 — 이번 방문에서만 끈다
  }
  window.fbq?.("consent", off ? "revoke" : "grant");
  if (off) {
    for (const name of ["_fbp", "_fbc"]) {
      for (const domain of ["", ...HOSTS.map((h) => `; domain=.${h.replace(/^www\./, "")}`)]) {
        document.cookie = `${name}=; Max-Age=0; path=/${domain}`;
      }
    }
  }
  listeners.forEach((cb) => cb());
}

/** useSyncExternalStore 용 — 단추가 방침의 국문 · 영문 두 곳에 있어 같이 바뀌게 */
export function subscribeAdMeasure(cb: () => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}
