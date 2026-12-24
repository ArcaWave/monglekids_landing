import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { dict, type Dict, type Lang } from "./dictionary";

type Ctx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  toggle: () => void;
  t: Dict;
};

const LanguageContext = createContext<Ctx | null>(null);

const STORAGE_KEY = "mongle-lang";

/**
 * Default language is English. We only switch to Korean when there's a
 * clear Korean signal:
 *   1. the visitor previously chose a language (localStorage), or
 *   2. their browser's languages include a Korean locale.
 * Everything else — including the prerendered SSG HTML, which has no
 * `window` — falls back to English.
 *
 * Browser only, and only after mount — see LanguageProvider.
 */
function detectLang(): Lang {
  if (typeof window === "undefined") return "en";
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "ko" || saved === "en") return saved;
  } catch {
    /* ignore */
  }
  const nav = window.navigator;
  const langs = [nav?.language, ...(nav?.languages ?? [])].filter(Boolean);
  const prefersKorean = langs.some((l) => l!.toLowerCase().startsWith("ko"));
  return prefersKorean ? "ko" : "en";
}

/** useLayoutEffect in the browser; a plain effect at prerender, where layout effects never run. */
const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function LanguageProvider({ children }: { children: ReactNode }) {
  // The prerendered (SSG) HTML is always English, so the first browser render
  // has to be English too. Picking Korean during that render made hydration
  // fail on every page for Korean visitors (React #425 / #418 / #423, then a
  // full client re-render). Start in English and switch right after mount.
  //
  // A layout effect, not a plain effect: the switch then finishes inside the
  // same task as hydration — before the browser paints again and before any
  // timer a mount effect started can fire (ScrollManager measures a #hash
  // target 80ms after mount, and Korean text has different heights).
  const [lang, setLangState] = useState<Lang>("en");

  useIsomorphicLayoutEffect(() => {
    setLangState(detectLang());
  }, []);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      window.localStorage.setItem(STORAGE_KEY, l);
    } catch {
      /* ignore */
    }
  }, []);

  const toggle = useCallback(() => {
    setLang(lang === "ko" ? "en" : "ko");
  }, [lang, setLang]);

  // Reflect current language on the <html> tag. The document title is not set
  // here: every page sets its own through <SEO>, and a site-wide title written
  // from this effect raced with it and sometimes replaced the page's title.
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const value = useMemo<Ctx>(
    () => ({ lang, setLang, toggle, t: dict[lang] }),
    [lang, setLang, toggle],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLang(): Ctx {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLang must be used within a LanguageProvider");
  }
  return ctx;
}

/** Render a string that contains literal `\n` characters as multi-line text. */
export function withBreaks(text: string) {
  const parts = text.split("\n");
  return parts.map((line, i) => (
    <span key={i}>
      {line}
      {i < parts.length - 1 ? <br /> : null}
    </span>
  ));
}
