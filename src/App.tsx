import { createRouter, useLocation, useNavigate } from "@solidjs/router";
import { onSettled } from "solid-js";
import type { JSX } from "@solidjs/web";
import { I18nProvider } from "./i18n";
import { Layout } from "./components/Layout";
import { LandingPage } from "./pages/Landing";
import { ClassPage } from "./pages/Class";
import { SpeakPage } from "./pages/Speak";
import { ReadPage } from "./pages/Read";
import { TeacherPage } from "./pages/Teacher";
import { AboutPage } from "./pages/About";
import "./index.css";

// Solid Router 2 has no <Navigate> component; redirects navigate on settle.
function Redirect(props: { to: string }) {
  const navigate = useNavigate();
  onSettled(() => navigate(props.to, { replace: true }));
  return null;
}

// / is the public home page. /app is the student app itself.
// The old root paths redirect to their /app equivalents so existing
// links, bookmarks, and QR codes keep working.
const Router = createRouter({
  routes: [
    { path: "/", component: LandingPage },
    { path: "/app", component: ClassPage },
    { path: "/app/speak", component: SpeakPage },
    { path: "/app/read", component: ReadPage },
    { path: "/app/teacher", component: TeacherPage },
    { path: "/app/about", component: AboutPage },
    { path: "/speak", component: () => <Redirect to="/app/speak" /> },
    { path: "/read", component: () => <Redirect to="/app/read" /> },
    { path: "/teacher", component: () => <Redirect to="/app/teacher" /> },
    { path: "/about", component: () => <Redirect to="/app/about" /> },
    { path: "*404", component: () => <Redirect to="/" /> },
  ],
});

function Shell(props: { children: JSX.Element }) {
  const location = useLocation();
  // The landing page has its own header; every /app route gets the app shell.
  return location.pathname === "/" ? <>{props.children}</> : <Layout>{props.children}</Layout>;
}

export default function App() {
  return (
    <I18nProvider>
      <Router>{(props) => <Shell>{props.children}</Shell>}</Router>
    </I18nProvider>
  );
}
