/**
 * src/components/GetApp.tsx — 기기에 맞는 설치 안내 (첫 화면 위 · 맨 아래)
 *
 *   아이폰          → 스토어 단추 대신 '태블릿으로 보내기' 카드 (아이폰 App Store 에서는 깔 수 없다)
 *   아이패드        → App Store 단추만
 *   안드로이드 태블릿 → Google Play 단추만
 *   안드로이드 휴대폰 → Google Play 단추(휴대폰에도 깔린다) + 태블릿에 설치하는 법
 *   PC · 붙기 전     → 두 단추 + '태블릿용 앱' 한 줄과 설치 안내(/get — 큰 QR)
 * 붙기 전(미리 만든 화면)에는 기기를 몰라 PC 와 같은 화면을 그린다 — src/lib/device.ts.
 */
import { Link } from "react-router-dom";
import StoreBadges from "./StoreBadges";
import SendToTablet from "./SendToTablet";
import { useLang } from "../i18n/LanguageContext";
import { useDevice } from "../lib/device";

export default function GetApp({
  place,
  className = "",
  center = false,
}: {
  place: string;
  className?: string;
  center?: boolean;
}) {
  const { t } = useLang();
  const device = useDevice();

  if (device === "iphone") {
    return <SendToTablet place={place} className={`${center ? "mx-auto" : ""} ${className}`} />;
  }

  const only =
    device === "ipad"
      ? "appstore"
      : device === "android-tablet" || device === "android-phone"
        ? "googleplay"
        : undefined;
  const onTablet = device === "ipad" || device === "android-tablet";

  return (
    <div className={className}>
      <StoreBadges place={place} only={only} className={center ? "justify-center" : ""} />
      {!onTablet && (
        <p className={`mt-3 text-[13px] leading-[1.6] text-ink-600 ${center ? "text-center" : ""}`}>
          {t.getApp.tabletOnly}
          {" · "}
          <Link
            to="/get"
            className="font-semibold text-grape-700 underline underline-offset-2 hover:text-grape-800"
          >
            {t.getApp.toTablet}
          </Link>
        </p>
      )}
    </div>
  );
}
