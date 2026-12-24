import { useState } from "react";
import { Plus, Minus } from "lucide-react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import SEO from "../components/SEO";
import { useLang } from "../i18n/LanguageContext";
import { breadcrumbSchema, faqSchema, webPageSchema } from "../seo/schema";

type Item = { q: string; a: string };
type Category = { title: string; items: Item[] };

const COPY = {
  ko: {
    eyebrow: "FAQ",
    title: "자주 묻는 질문",
    sub: "부모님들이 가장 자주 묻는 것들을 카테고리별로 모았어요.",
    categories: [
      {
        title: "서비스 소개",
        items: [
          {
            q: "몽글키즈는 어떤 서비스인가요?",
            a: "만 3–7세 아이를 위한 태블릿 앱입니다. 아이가 뭉이네 집과 마을에서 손 씻기, 옷 입기, 같이 먹기, 정리하기 같은 짧은 생활 이야기로 놀아요.",
          },
          {
            q: "아이는 무엇을 하나요?",
            a: "하는 사람은 아이입니다. 뭉이가 틀리면 아이가 도와주고, 아이가 먼저 하면 뭉이가 따라 합니다. 누르고, 옮기고, 닦고, 고르면 이야기가 이어져요.",
          },
          {
            q: "기존 학습 앱과 어떻게 다른가요?",
            a: "문제를 풀고 점수를 받는 앱이 아닙니다. 생활 속 이야기로 놀면서 습관을 만나요. 점수도 없고 지는 것도 없습니다.",
          },
        ],
      },
      {
        title: "교육 방식",
        items: [
          {
            q: "아이가 무엇을 했는지 어떻게 보나요?",
            a: "부모 리포트에서 어떤 습관 이야기를 했는지, 혼자 했는지 도움을 받았는지 보실 수 있어요. 점수는 매기지 않습니다.",
          },
          {
            q: "스크린 타임이 더 늘어나는 것 아닌가요?",
            a: "화면을 쓰는 앱인 것은 맞아요. 다만 아이가 직접 해야 이야기가 이어지고, 이야기 한 편은 짧게 끝나요.",
          },
          {
            q: "부모가 함께 해야 하나요?",
            a: "혼자서도 충분히 사용할 수 있도록 설계되어 있습니다. 일주일에 한 번 부모 리포트를 보고, 아이가 해 본 이야기를 함께 나눠 보시면 좋아요.",
          },
        ],
      },
      {
        title: "이용 조건",
        items: [
          {
            q: "가격은 얼마인가요?",
            a: "지금은 무료이고, 앱 안에 구매할 것이 없습니다. 유료 콘텐츠가 생기면 결제하기 전에 가격을 먼저 보여드립니다.",
          },
          {
            q: "어떤 기기에서 사용할 수 있나요?",
            a: "iPad와 안드로이드 태블릿에서 사용할 수 있습니다.",
          },
          {
            q: "인터넷이 없어도 사용할 수 있나요?",
            a: "처음 설정할 때와 리포트를 메일이나 휴대폰으로 받을 때는 인터넷이 필요합니다. 이야기는 앱 안에 들어 있어요.",
          },
          {
            q: "한 부모 계정에서 여러 자녀를 등록할 수 있나요?",
            a: "네, 한 부모 계정에 여덟 명까지 아이 프로필을 만들 수 있습니다. 놀이 기록과 부모 리포트는 아이마다 따로 관리됩니다.",
          },
          {
            q: "한국어 외에 영어로도 사용할 수 있나요?",
            a: "네, 한국어와 영어 두 언어를 지원합니다. 우측 상단의 언어 토글로 바꿀 수 있어요. 추가 언어는 점진적으로 확장할 예정입니다.",
          },
        ],
      },
      {
        title: "개인정보 보호",
        items: [
          {
            q: "자녀의 개인정보는 어떻게 보호되나요?",
            a: "앱에는 광고 표시 없음, 사용자 추적 없음, 광고 식별자 사용 없음, 제3자 분석 도구 없음. 카메라 영상은 기기 안에서만 잠깐 보고, 저장하거나 보내지 않습니다. 자세한 내용은 개인정보처리방침 페이지를 참고해주세요.",
          },
          {
            q: "데이터는 어디에 저장되나요?",
            a: "보호자가 가입하고 동의하면 아이 프로필(닉네임, 태어난 해, 선택한 경우 성별)과 놀이 기록이 기기와 회사 서버(Supabase, 대한민국 서울)에 저장됩니다. 리포트를 만들고 다른 기기에서 이어서 놀기 위해서예요. 설정에서 언제든 내려받거나 지울 수 있습니다.",
          },
        ],
      },
    ] satisfies Category[],
  },
  en: {
    eyebrow: "FAQ",
    title: "Frequently asked questions",
    sub: "The questions parents ask the most, grouped by topic.",
    categories: [
      {
        title: "About the service",
        items: [
          {
            q: "What is Monglekids?",
            a: "A tablet app for kids aged 3–7. Children visit Moong's house and village and play short stories about everyday life: washing hands, getting dressed, eating together, tidying up.",
          },
          {
            q: "What does my child do?",
            a: "Your child is the one who does things. Sometimes Moong gets it wrong and waits for help. Sometimes your child goes first and Moong follows. Tapping, dragging, wiping and choosing move the story forward.",
          },
          {
            q: "How does it differ from existing learning apps?",
            a: "It isn't an app for solving problems and earning scores. Children meet everyday habits by playing through stories. There are no scores and no losing.",
          },
        ],
      },
      {
        title: "Educational approach",
        items: [
          {
            q: "How do I see what my child did?",
            a: "The parent report shows which habits came up, and what your child did alone or with help. It doesn't give scores.",
          },
          {
            q: "Won't this just add to screen time?",
            a: "It does use a screen. But the story only moves forward when your child does something, and each story is short.",
          },
          {
            q: "Do parents need to participate?",
            a: "It's designed so kids can use it on their own. Looking at the weekly parent report and talking about the stories your child played is a nice way to join in.",
          },
        ],
      },
      {
        title: "Practical questions",
        items: [
          {
            q: "How much does it cost?",
            a: "It's free today, and there is nothing to buy in the app. If we add paid content, you will see the price before you pay.",
          },
          {
            q: "What devices does it run on?",
            a: "iPad and Android tablets.",
          },
          {
            q: "Do I need internet?",
            a: "You need it for the first setup, and to get the report by email or on your phone. The stories themselves are inside the app.",
          },
          {
            q: "Can siblings share one parent account?",
            a: "Yes. One parent account can have up to eight child profiles. Each child has separate play records and a separate report.",
          },
          {
            q: "Is it available in English?",
            a: "Yes, both Korean and English are supported. Use the language toggle at the top right. More languages will follow over time.",
          },
        ],
      },
      {
        title: "Privacy",
        items: [
          {
            q: "How is my child's information protected?",
            a: "In the app: no ads, no user tracking, no advertising identifiers, no third-party analytics. Camera pictures are looked at only on the device, and are not saved or sent. See the privacy policy page for full detail.",
          },
          {
            q: "Where is data stored?",
            a: "After a parent signs up and gives consent, the child's profile (nickname, year of birth, and gender if you choose to add it) and play records are stored on the device and on our server (Supabase, in Seoul, Republic of Korea). We use them to make the report and to let your child continue on another device. You can download or delete them at any time in Settings.",
          },
        ],
      },
    ] satisfies Category[],
  },
} as const;

export default function FAQPage() {
  const { lang } = useLang();
  const c = COPY[lang];
  const [open, setOpen] = useState<string | null>(`0-0`);

  // Flat list for FAQ schema
  const flat = c.categories.flatMap((cat) => cat.items);

  const seo =
    lang === "ko"
      ? {
          title: "FAQ · 몽글키즈 자주 묻는 질문",
          description:
            "몽글키즈에 대해 부모님들이 가장 자주 묻는 질문을 카테고리별로 정리했습니다. 서비스 소개, 교육 방식, 이용 조건, 개인정보 보호.",
        }
      : {
          title: "FAQ · Monglekids Questions Parents Ask",
          description:
            "What parents ask most about Monglekids — organized by topic: about the service, educational approach, practical questions, and privacy.",
        };

  return (
    <div className="relative min-h-screen overflow-x-clip bg-cream-50 text-ink-800">
      <SEO
        title={seo.title}
        description={seo.description}
        path="/faq"
        jsonLd={[
          webPageSchema({
            url: "/faq",
            name: seo.title,
            description: seo.description,
            inLanguage: lang === "ko" ? "ko-KR" : "en-US",
          }),
          faqSchema(flat),
          breadcrumbSchema([
            { name: lang === "ko" ? "홈" : "Home", url: "/" },
            { name: "FAQ", url: "/faq" },
          ]),
        ]}
      />
      <Header />

      <main>
        {/* Hero */}
        <section className="relative pt-12 pb-12 md:pt-20 md:pb-16">
          <div className="container-page">
            <div className="mx-auto max-w-3xl text-center">
              <span className="font-display inline-flex items-center gap-2 rounded-full bg-grape-50 px-3 py-1 text-[11.5px] font-semibold uppercase tracking-[0.16em] text-grape-700 ring-1 ring-grape-100">
                {c.eyebrow}
              </span>
              <h1 className="mt-4 text-balance text-[32px] font-bold leading-[1.22] tracking-tight text-ink-900 sm:text-[38px] md:text-[44px]">
                {c.title}
              </h1>
              <p className="mt-3 text-balance text-[15.5px] text-ink-600 md:text-[16.5px]">
                {c.sub}
              </p>
            </div>
          </div>
        </section>

        {/* FAQ categories */}
        <section className="relative pb-24 md:pb-32">
          <div className="container-page">
            <div className="mx-auto max-w-3xl space-y-12">
              {c.categories.map((cat, ci) => (
                <div key={cat.title}>
                  <h2 className="font-display mb-4 text-[12px] font-semibold uppercase tracking-[0.16em] text-grape-700">
                    {cat.title}
                  </h2>
                  <div className="divide-y divide-grape-100/70 overflow-hidden rounded-[24px] bg-white ring-1 ring-grape-100/70 clay-shadow-sm">
                    {cat.items.map((item, ii) => {
                      const id = `${ci}-${ii}`;
                      const isOpen = open === id;
                      return (
                        <div key={item.q}>
                          <button
                            type="button"
                            onClick={() => setOpen(isOpen ? null : id)}
                            className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left transition hover:bg-cream-100/40 sm:px-6"
                            aria-expanded={isOpen}
                          >
                            <span className="text-[15px] font-semibold text-ink-900 sm:text-[16px]">
                              {item.q}
                            </span>
                            <span
                              className={[
                                "inline-flex h-9 w-9 flex-none items-center justify-center rounded-full transition",
                                isOpen
                                  ? "bg-grape-600 text-white"
                                  : "bg-grape-50 text-grape-700",
                              ].join(" ")}
                            >
                              {isOpen ? (
                                <Minus className="h-4 w-4" />
                              ) : (
                                <Plus className="h-4 w-4" />
                              )}
                            </span>
                          </button>
                          <div
                            className={[
                              "grid overflow-hidden transition-all duration-300 ease-out",
                              isOpen
                                ? "grid-rows-[1fr] opacity-100"
                                : "grid-rows-[0fr] opacity-0",
                            ].join(" ")}
                          >
                            <div className="min-h-0">
                              <p className="px-5 pb-6 text-[14.5px] leading-[1.78] text-ink-600 sm:px-6">
                                {item.a}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
