/**
 * Site-wide constants. Single source of truth for SEO meta + JSON-LD.
 */

export const SITE = {
  name: "Monglekids",
  brandKo: "몽글키즈",
  brandEn: "Monglekids",
  url: "https://www.monglekids.com",
  defaultLocale: "ko_KR",
  altLocale: "en_US",
  twitterHandle: "@monglekids",
  themeColor: "#d09375",

  /** OG image — 1200×630 PNG with the real brand lockup (KakaoTalk/FB/X-safe). */
  ogImage: "/og-image.png?v=2", // bump v when the image changes: share previews are cached by URL
  /** Square brand mascot for JSON-LD `logo` field */
  logo: "/brand/mascot.png",

  contact: {
    email: "help@arcawave.xyz",
  },

  /** Public store listings (ids from the app repo's eas.json / app.json). */
  stores: {
    // The app is only on the Korean App Store: without /kr/ the link is a 404.
    appStore: {
      ko: "https://apps.apple.com/kr/app/%EB%AA%BD%EA%B8%80%ED%82%A4%EC%A6%88/id6767938840",
      en: "https://apps.apple.com/kr/app/%EB%AA%BD%EA%B8%80%ED%82%A4%EC%A6%88/id6767938840?l=en-GB",
    },
    googlePlay: "https://play.google.com/store/apps/details?id=com.uauo.artvillage",
    /**
     * App Store Connect 캠페인 링크의 pt 값(개발자 계정마다 하나 — 분석 › 캠페인 링크 만들기에서 보인다).
     * 넣으면 광고의 캠페인 이름이 App Store 주소에 붙어 캠페인별 설치 수가 나온다(src/lib/storeLinks.ts). 비어 있으면 안 붙인다.
     */
    appStoreProviderToken: "",
  },

  /**
   * 광고 성과 측정 (src/lib/metaPixel.ts — 처리방침 5.1). 픽셀 ID 는 공개 값이다.
   * 비어 있으면 Meta 스크립트를 싣지 않는다.
   */
  ads: {
    // Meta 비즈니스 포트폴리오(Arcawave)의 데이터 세트 '몽글키즈 랜딩' — 2026-12-20 Josh 가 만듦
    metaPixelId: "1807225810340650",
  },

  /** Operating company. Used in Organization schema + footer / privacy. */
  operator: {
    legalName: "Arcawave",
    legalNameKo: "아르카웨이브",
    shortName: "Arcawave",
    founder: "두지언",
    /** Korean business registration number (사업자등록번호). */
    bizRegNo: "332-12-02704",
    foundingYear: 2026,
    address: {
      // TODO: replace with the real registered office address (still pending).
      streetAddress: "",
      addressLocality: "",
      addressRegion: "",
      postalCode: "",
      addressCountry: "KR",
    },
  },

  /**
   * sameAs profile URLs. Placeholders for now — used by Organization JSON-LD
   * to help search engines and AI assistants link Monglekids to our other
   * surfaces. Update these when real profiles exist.
   */
  sameAs: [
    "https://www.instagram.com/monglekids",
    "https://x.com/monglekids",
    "https://www.youtube.com/@monglekids",
    "https://www.linkedin.com/company/arcawave",
    "https://github.com/ArcaWave",
  ],

  /**
   * Verification meta values. Fill in once you've registered the domain in
   * each console — every value here is rendered as a `<meta>` tag.
   */
  verification: {
    google: "",
    naver: "74a2daaef12c0e097b25e7f65814aa93f42ae5ca",
    bing: "",
  },
} as const;

export type SiteConfig = typeof SITE;

/** Build an absolute URL from a path. */
export function abs(path: string): string {
  if (path.startsWith("http")) return path;
  return `${SITE.url}${path.startsWith("/") ? path : `/${path}`}`;
}
