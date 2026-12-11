import { Suspense, lazy, useEffect, useState } from "react";
import {
  Routes,
  Route,
  NavLink,
  Link,
  useLocation,
  Navigate,
} from "react-router-dom";
import { MotionConfig, motion } from "framer-motion";
import {
  Menu,
  X,
  LayoutDashboard,
  Compass,
  Route as RouteIcon,
  BookOpen,
  UserRound,
  Settings as SettingsIcon,
  LogOut,
  ChartNoAxesCombined,
} from "lucide-react";
import { useApp } from "./context/AppContext";
import { Brand, Empty } from "./components/UI";
import CustomCursor from "./components/Cursor";
import Landing from "./pages/Landing";
import Auth from "./pages/Auth";
import Profile from "./pages/Profile";
import Dashboard from "./pages/Dashboard";
import { Explorer, Details, Comparison } from "./pages/Careers";
import Roadmap from "./pages/Roadmap";
import Library from "./pages/Library";
import Settings from "./pages/Settings";
const Analysis = lazy(() => import("./pages/Analysis"));
function Protect({ children }) {
  const { mode, state } = useApp(),
    { pathname } = useLocation();
  if (!mode) return <Navigate to="/signup" replace />;
  if (mode === "load-error")
    return (
      <Empty title="Account could not load">
        Reload this page to retry. Your cloud data has not been overwritten.
      </Empty>
    );
  if (
    !state.profile.onboarded &&
    !["/onboarding", "/profile"].includes(pathname)
  )
    return <Navigate to="/onboarding" replace />;
  return children;
}
function themeFor(pathname) {
  if (pathname === "/") return "landing-split";
  if (/^\/(careers|compare|analysis)/.test(pathname))
    return "glacier-navy";
  if (/^\/(dashboard|roadmap)/.test(pathname)) return "teal-cream";
  if (pathname === "/library") return "cream-teal";
  if (/^\/(onboarding|profile)/.test(pathname)) return "navy-mix";
  if (pathname === "/settings") return "ink-mix";
  return "ink-orchid";
}
export default function App() {
  const { mode, loading, error, busy, logout } = useApp(),
    { pathname } = useLocation(),
    [menu, setMenu] = useState(false);
  useEffect(() => {
    setMenu(false);
    window.scrollTo(0, 0);
  }, [pathname]);
  const theme = themeFor(pathname);
  const routes = [
    ["/dashboard", "Overview", LayoutDashboard],
    ["/careers", "Explore careers", Compass],
    ["/analysis", "Skill analysis", ChartNoAxesCombined],
    ["/roadmap", "My roadmap", RouteIcon],
    ["/library", "Learning library", BookOpen],
    ["/profile", "My profile", UserRound],
    ["/settings", "Settings", SettingsIcon],
  ];
  return (
    <MotionConfig reducedMotion="user">
      <div className={`app theme-${theme}`}>
        <CustomCursor />
        <a href="#main" className="skip">
          Skip to content
        </a>
        <header className="topbar">
          <Brand />
          <div className="top-actions">
            {mode ? (
              <>
                <span className="small workspace-label">
                  {mode === "local"
                    ? "Device workspace"
                    : "Connected workspace"}
                  {busy ? " · Saving…" : ""}
                </span>
                <button
                  className="text-button"
                  disabled={busy}
                  onClick={logout}
                >
                  <LogOut size={17} />
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-button">
                  Sign in
                </Link>
                <Link to="/signup" className="button small-button">
                  Get started
                </Link>
              </>
            )}
            <button
              className="icon-button menu-button"
              aria-label="Toggle navigation"
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </header>
        {pathname !== "/" && (
          <nav
            className={`side-nav ${menu ? "open" : ""}`}
            aria-label="Main navigation"
          >
            <p className="eyebrow">YOUR NEXT CHAPTER</p>
            {routes.map(([to, label, Icon]) => (
              <NavLink key={to} to={to}>
                <Icon size={19} />
                {label}
              </NavLink>
            ))}
            <div className="nav-foot">
              ज्ञान · 未来
              <br />
              <span>Knowledge shaping the future.</span>
            </div>
          </nav>
        )}
        <main
          id="main"
          className={pathname === "/" ? "landing" : "main-content"}
        >
          {error && (
            <div role="alert" className="error-banner">
              {error}
            </div>
          )}
          {loading ? (
            <div role="status" className="loading">
              Opening your workspace…
            </div>
          ) : (
            <Suspense fallback={<p role="status">Loading analysis…</p>}>
              <motion.div
                key={pathname}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
              >
                <Routes>
                  <Route path="/" element={<Landing />} />
                  <Route path="/login" element={<Auth />} />
                  <Route path="/signup" element={<Auth />} />
                  <Route path="/careers" element={<Explorer />} />
                  <Route path="/careers/:slug" element={<Details />} />
                  <Route path="/compare" element={<Comparison />} />
                  <Route path="/library" element={<Library />} />
                  {[
                    ["/dashboard", <Dashboard />],
                    ["/onboarding", <Profile />],
                    ["/profile", <Profile />],
                    ["/analysis", <Analysis />],
                    ["/analysis/:slug", <Analysis />],
                    ["/roadmap", <Roadmap />],
                    ["/settings", <Settings />],
                  ].map(([path, element]) => (
                    <Route
                      key={path}
                      path={path}
                      element={<Protect>{element}</Protect>}
                    />
                  ))}
                  <Route
                    path="*"
                    element={
                      <Empty
                        title="This path hasn’t been mapped"
                        to="/"
                        label="Back to the beginning"
                      />
                    }
                  />
                </Routes>
              </motion.div>
            </Suspense>
          )}
        </main>
        <footer className={pathname === "/" ? "" : "content-footer"}>
          GYANOMIRAI <span>Your future, thoughtfully built.</span>
        </footer>
      </div>
    </MotionConfig>
  );
}
