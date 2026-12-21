/**
 * src/lib/storeLinks.ts — 스토어 주소 · 태블릿으로 보낼 설치 주소 · 캠페인 이름 잇기
 *
 * 앱에는 광고 SDK 가 없어 설치 수는 스토어가 세어 준다. 광고 주소의 캠페인 이름(utm_campaign)을
 * 스토어 주소까지 이어 붙이면 App Store Connect(캠페인 링크 pt · ct) · Play Console(referrer 의 utm)이
 * 캠페인별 설치 수를 보여 준다:
 *   광고(…?utm_campaign=X) → 랜딩(휴대폰) → 태블릿으로 보내기(/get?c=X) → 스토어(ct=X · referrer)
 * App Store 쪽은 개발자 계정의 값(SITE.stores.appStoreProviderToken — pt)이 있어야 붙는다. 비어 있으면 그냥 주소.
 * 캠페인 이름은 영문 · 숫자 · - _ . 만, 30자까지(App Store 캠페인 이름 규칙에 맞춤). 한글 등은 버린다.
 */
import { SITE } from "../seo/site";
import type { Lang } from "../i18n/dictionary";

const KEY = "mk:campaign";
const clean = (v: string | null): string => (v ?? "").replace(/[^A-Za-z0-9_.-]/g, "").slice(0, 30);

type Campaign = { name: string; source: string };

/** 이 방문의 캠페인 — 주소의 utm_campaign(또는 태블릿으로 넘어온 c)를 탭이 열려 있는 동안 기억한다 */
export function campaign(): Campaign {
  const none: Campaign = { name: "", source: "" };
  if (typeof window === "undefined") return none;
  const q = new URLSearchParams(window.location.search);
  const name = clean(q.get("utm_campaign") ?? q.get("c"));
  if (name) {
    const now: Campaign = { name, source: clean(q.get("utm_source") ?? q.get("s")) };
    try {
      window.sessionStorage.setItem(KEY, JSON.stringify(now));
    } catch {
      /* 저장소를 못 쓰는 브라우저 — 이 페이지에서만 */
    }
    return now;
  }
  try {
    const saved = JSON.parse(window.sessionStorage.getItem(KEY) ?? "null") as Campaign | null;
    if (saved && typeof saved.name === "string") return { name: clean(saved.name), source: clean(saved.source) };
  } catch {
    /* 없음 */
  }
  return none;
}

export function appStoreUrl(lang: Lang): string {
  const base = SITE.stores.appStore[lang];
  const pt = SITE.stores.appStoreProviderToken;
  const { name } = campaign();
  if (!pt || !name) return base;
  const u = new URL(base);
  u.searchParams.set("pt", pt);
  u.searchParams.set("ct", name);
  u.searchParams.set("mt", "8");
  return u.toString();
}

export function playStoreUrl(): string {
  const { name, source } = campaign();
  if (!name) return SITE.stores.googlePlay;
  const u = new URL(SITE.stores.googlePlay);
  u.searchParams.set(
    "referrer",
    `utm_source=${source || "landing"}&utm_medium=landing&utm_campaign=${name}`,
  );
  return u.toString();
}

/** 태블릿에서 열 설치 주소 — 공유 · 복사 · QR 에 담는다. /get 이 태블릿의 스토어로 바로 보낸다. */
export function tabletLink(): string {
  const { name, source } = campaign();
  const u = new URL("/get", SITE.url);
  if (name) u.searchParams.set("c", name);
  if (name && source) u.searchParams.set("s", source);
  return u.toString();
}
