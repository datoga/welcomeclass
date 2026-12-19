import { createRouter } from "@solidjs/router";
import { I18nProvider } from "./i18n";
import { Layout } from "./components/Layout";
import { ClassPage } from "./pages/Class";
import { SpeakPage } from "./pages/Speak";
import { ReadPage } from "./pages/Read";
import { TeacherPage } from "./pages/Teacher";
import { AboutPage } from "./pages/About";
import "./index.css";

const Router = createRouter({
  routes: [
    { path: "/", component: ClassPage },
    { path: "/speak", component: SpeakPage },
    { path: "/read", component: ReadPage },
    { path: "/teacher", component: TeacherPage },
    { path: "/about", component: AboutPage },
    { path: "*404", component: ClassPage },
  ],
});

export default function App() {
  return (
    <I18nProvider>
      <Router>{(props) => <Layout>{props.children}</Layout>}</Router>
    </I18nProvider>
  );
}
