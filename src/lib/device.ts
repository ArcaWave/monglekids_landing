/**
 * src/lib/device.ts — 방문자의 기기 종류 (설치 안내를 기기에 맞게)
 *
 * 몽글키즈는 태블릿용이다: iOS 는 아이패드 전용이라 아이폰에서는 App Store 에서 깔 수 없고,
 * 안드로이드는 휴대폰에도 깔리지만 태블릿 화면에 맞춰 만들었다. 광고는 대부분 휴대폰에서 보므로
 * 휴대폰에서 온 방문자는 '태블릿으로 보내기'로 안내한다(2026-12-20 Josh).
 *
 * 기기 판단은 브라우저에서만 한다 — 미리 만든 화면(SSG)에는 기기가 없어서, 붙기 전에는 null 이다.
 */
import { useEffect, useState } from "react";

export type Device = "iphone" | "ipad" | "android-phone" | "android-tablet" | "desktop";

export function detectDevice(): Device {
  const ua = navigator.userAgent;
  if (/iPhone|iPod/i.test(ua)) return "iphone";
  // 아이패드 사파리는 맥처럼 'Macintosh' 로 보여 손가락 수로 가른다
  if (/iPad/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) return "ipad";
  // 안드로이드 크롬은 휴대폰에서만 'Mobile' 을 붙인다
  if (/Android/i.test(ua)) return /Mobile/i.test(ua) ? "android-phone" : "android-tablet";
  return "desktop";
}

/** 화면이 붙은 뒤의 기기 종류. 그 전(미리 만든 화면 포함)에는 null — 그동안은 모든 기기에 맞는 기본 화면을 그린다. */
export function useDevice(): Device | null {
  const [device, setDevice] = useState<Device | null>(null);
  useEffect(() => {
    setDevice(detectDevice());
  }, []);
  return device;
}
