/**
 * Schema.org JSON-LD generators.
 *
 * Each function returns a plain object that should be JSON.stringify'd into
 * a `<script type="application/ld+json">` tag. Keep them small, factual,
 * and aligned with what the page actually says — Google penalises mismatched
 * structured data.
 */

import { SITE, abs } from "./site";

export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE.url}/#organization`,
    name: SITE.operator.legalName,
    legalName: SITE.operator.legalName,
    alternateName: [SITE.operator.shortName, SITE.brandKo, SITE.brandEn],
    url: SITE.url,
    logo: abs(SITE.logo),
    foundingDate: String(SITE.operator.foundingYear),
    founder: {
      "@type": "Person",
      name: SITE.operator.founder,
    },
    address: {
      "@type": "PostalAddress",
      // Street/locality omitted until the registered address is finalized.
      ...(SITE.operator.address.streetAddress
        ? {
            streetAddress: SITE.operator.address.streetAddress,
            addressLocality: SITE.operator.address.addressLocality,
            addressRegion: SITE.operator.address.addressRegion,
            postalCode: SITE.operator.address.postalCode,
          }
        : {}),
      addressCountry: SITE.operator.address.addressCountry,
    },
    contactPoint: {
      "@type": "ContactPoint",
      email: SITE.contact.email,
      contactType: "customer support",
      availableLanguage: ["Korean", "English"],
    },
    sameAs: [...SITE.sameAs],
  };
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE.url}/#website`,
    url: SITE.url,
    name: SITE.brandKo,
    alternateName: SITE.brandEn,
    description:
      "만 3–7세 아이가 뭉이와 놀며 생활 습관을 익히는 태블릿 앱. 손 씻기, 옷 입기, 같이 먹기, 정리하기 같은 짧은 이야기로 놀아요.",
    inLanguage: ["ko-KR", "en-US"],
    publisher: { "@id": `${SITE.url}/#organization` },
  };
}

export function educationalAppSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "EducationalApplication",
    "@id": `${SITE.url}/#app`,
    name: SITE.brandKo,
    alternateName: SITE.brandEn,
    operatingSystem: "iPadOS, Android",
    installUrl: [SITE.stores.appStore.ko, SITE.stores.googlePlay],
    applicationCategory: "EducationalApplication",
    applicationSubCategory: "Everyday habits, Play",
    audience: {
      "@type": "EducationalAudience",
      educationalRole: "student",
      audienceType: "Children aged 3–7, Parents",
    },
    educationalUse: [
      "Everyday habits",
      "Self-directed learning",
    ],
    learningResourceType: "Interactive story",
    typicalAgeRange: "3-7",
    isAccessibleForFree: true,
    inLanguage: ["ko-KR", "en-US"],
    publisher: { "@id": `${SITE.url}/#organization` },
    description:
      "몽글키즈(Monglekids)는 만 3–7세 아이를 위한 태블릿 앱입니다. 뭉이네 집과 마을에서 손 씻기, 옷 입기, 같이 먹기, 정리하기 같은 짧은 생활 이야기로 놀고, 보호자는 리포트로 어떤 습관을 했는지 봅니다.",
  };
}

type Crumb = { name: string; url: string };

export function breadcrumbSchema(crumbs: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: abs(c.url),
    })),
  };
}

type Faq = { q: string; a: string };

export function faqSchema(items: Faq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };
}

export function webPageSchema(opts: {
  url: string;
  name: string;
  description: string;
  inLanguage?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${abs(opts.url)}#webpage`,
    url: abs(opts.url),
    name: opts.name,
    description: opts.description,
    inLanguage: opts.inLanguage ?? "ko-KR",
    isPartOf: { "@id": `${SITE.url}/#website` },
    about: { "@id": `${SITE.url}/#organization` },
    publisher: { "@id": `${SITE.url}/#organization` },
  };
}
