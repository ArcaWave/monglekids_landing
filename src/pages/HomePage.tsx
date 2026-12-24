import Header from "../components/Header";
import Hero from "../components/Hero";
import EnergyGap from "../components/EnergyGap";
import Play from "../components/Play";
import Report from "../components/Report";
import NewsletterSection from "../components/NewsletterSection";
import FAQ from "../components/FAQ";
import FinalCTA from "../components/FinalCTA";
import Footer from "../components/Footer";
import SEO from "../components/SEO";
import { useLang } from "../i18n/LanguageContext";
import {
  educationalAppSchema,
  organizationSchema,
  webPageSchema,
  websiteSchema,
} from "../seo/schema";

export default function HomePage() {
  const { lang } = useLang();

  const seo =
    lang === "ko"
      ? {
          title:
            "몽글키즈 · 뭉이와 놀며 배우는 생활 습관 | 만 3–7세 태블릿 앱",
          description:
            "몽글키즈는 만 3–7세 아이를 위한 태블릿 앱입니다. 뭉이와 함께 손 씻기, 옷 입기, 같이 먹기, 정리하기 같은 짧은 생활 이야기로 놀아요. 부모 리포트를 제공합니다.",
        }
      : {
          title:
            "Monglekids · Everyday Habits Through Play | Tablet App for Ages 3–7",
          description:
            "Monglekids is a tablet app for ages 3–7. Children play short stories about washing hands, getting dressed, eating together and tidying up with a character named Moong. Includes a parent report.",
        };

  const jsonLd = [
    organizationSchema(),
    websiteSchema(),
    educationalAppSchema(),
    webPageSchema({
      url: "/",
      name: seo.title,
      description: seo.description,
      inLanguage: lang === "ko" ? "ko-KR" : "en-US",
    }),
  ];

  return (
    <div className="relative min-h-screen overflow-x-clip bg-cream-50 text-ink-800">
      <SEO
        title={seo.title}
        description={seo.description}
        path="/"
        jsonLd={jsonLd}
      />
      <Header />
      <main>
        <Hero />
        <EnergyGap />
        <Play />
        <Report />
        <NewsletterSection />
        <FAQ />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
