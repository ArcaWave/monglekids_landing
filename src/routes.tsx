import type { RouteRecord } from "vite-react-ssg";
import RootLayout from "./layouts/RootLayout";
import HomePage from "./pages/HomePage";
import PrivacyPage from "./pages/PrivacyPage";
import AboutPage from "./pages/AboutPage";
import MethodPage from "./pages/MethodPage";
import FAQPage from "./pages/FAQPage";
import NewsPage from "./pages/NewsPage";
import NewsIssuePage from "./pages/NewsIssuePage";
import UnsubscribePage from "./pages/UnsubscribePage";
import DeleteAccountPage from "./pages/DeleteAccountPage";
import TermsPage from "./pages/TermsPage";
import AuthConfirmedPage from "./pages/AuthConfirmedPage";
import GetPage from "./pages/GetPage";
import { allSlugs } from "./lib/newsletters";

export const routes: RouteRecord[] = [
  {
    path: "/",
    Component: RootLayout,
    children: [
      {
        index: true,
        Component: HomePage,
        entry: "src/pages/HomePage.tsx",
      },
      {
        path: "privacy",
        Component: PrivacyPage,
        entry: "src/pages/PrivacyPage.tsx",
      },
      {
        path: "about",
        Component: AboutPage,
        entry: "src/pages/AboutPage.tsx",
      },
      {
        path: "method",
        Component: MethodPage,
        entry: "src/pages/MethodPage.tsx",
      },
      {
        path: "faq",
        Component: FAQPage,
        entry: "src/pages/FAQPage.tsx",
      },
      {
        path: "news",
        Component: NewsPage,
        entry: "src/pages/NewsPage.tsx",
      },
      {
        path: "news/:slug",
        Component: NewsIssuePage,
        entry: "src/pages/NewsIssuePage.tsx",
        // Prerender every published issue.
        getStaticPaths: () => allSlugs().map((slug) => `/news/${slug}`),
      },
      {
        path: "unsubscribe",
        Component: UnsubscribePage,
        entry: "src/pages/UnsubscribePage.tsx",
      },
      {
        path: "delete-account",
        Component: DeleteAccountPage,
        entry: "src/pages/DeleteAccountPage.tsx",
      },
      {
        path: "terms",
        Component: TermsPage,
        entry: "src/pages/TermsPage.tsx",
      },
      {
        // 설치 안내 — 휴대폰에서 태블릿으로 넘긴 주소가 여기로 온다 (태블릿이면 스토어로 바로)
        path: "get",
        Component: GetPage,
        entry: "src/pages/GetPage.tsx",
      },
      {
        // 앱 가입 확인 메일의 링크를 누른 뒤 (첫 화면에 인증 값이 붙어 오면 RootLayout 이 이리로 넘긴다)
        path: "auth/confirmed",
        Component: AuthConfirmedPage,
        entry: "src/pages/AuthConfirmedPage.tsx",
      },
    ],
  },
];
