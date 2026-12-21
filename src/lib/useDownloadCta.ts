import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useLang } from "../i18n/LanguageContext";
import { useScrollToSection } from "./useScrollToSection";
import { detectDevice } from "./device";
import { appStoreUrl, playStoreUrl } from "./storeLinks";
import { trackStoreClick } from "./metaPixel";

/**
 * "Download the app" CTA handler — 기기에 맞춰 (src/lib/device.ts):
 *   아이패드 → App Store · 안드로이드(태블릿 · 휴대폰) → Google Play
 *   아이폰 → 설치 안내(/get): 아이폰 App Store 에서는 깔 수 없어 태블릿으로 보내게 한다
 *   PC → there's no single right store, so it scrolls to the hero, where both store badges are shown.
 */
export function useDownloadCta() {
  const { lang } = useLang();
  const navigate = useNavigate();
  const scrollTo = useScrollToSection();
  return useCallback(() => {
    const device = detectDevice();
    if (device === "ipad") {
      trackStoreClick("appstore", "cta");
      window.location.href = appStoreUrl(lang);
      return;
    }
    if (device === "android-tablet" || device === "android-phone") {
      trackStoreClick("googleplay", "cta");
      window.location.href = playStoreUrl();
      return;
    }
    if (device === "iphone") {
      navigate("/get");
      return;
    }
    scrollTo("top");
  }, [lang, navigate, scrollTo]);
}
