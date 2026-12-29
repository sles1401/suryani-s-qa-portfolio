import { Component, lazy, Suspense, type ComponentType, type ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BrowserRouter, Navigate, Routes, Route, useLocation } from "react-router-dom";
import { Analytics } from "@vercel/analytics/react";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { AvailabilityProvider } from "@/contexts/AvailabilityContext";
import ScrollToTop from "./components/ScrollToTop";
import CustomCursor from "./components/CustomCursor";
import CommandPalette from "./components/CommandPalette";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";

const RELOAD_KEY = "chunk-reload-attempted";

const lazyWithRetry = <T extends ComponentType<unknown>>(
  importer: () => Promise<{ default: T }>
) =>
  lazy(async () => {
    try {
      const mod = await importer();
      if (typeof window !== "undefined") sessionStorage.removeItem(RELOAD_KEY);
      return mod;
    } catch (err) {
      if (typeof window !== "undefined" && !sessionStorage.getItem(RELOAD_KEY)) {
        sessionStorage.setItem(RELOAD_KEY, "1");
        window.location.reload();
        return new Promise<never>(() => {});
      }
      throw err;
    }
  });

class RouteErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
          <p className="text-base font-medium text-foreground">
            Halaman gagal dimuat karena pembaruan aplikasi atau koneksi terputus.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            Muat Ulang
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const Resume = lazyWithRetry(() => import("./pages/Resume"));
const Contact = lazyWithRetry(() => import("./pages/Contact"));
const Projects = lazyWithRetry(() => import("./pages/Projects"));
const CaseStudy = lazyWithRetry(() => import("./pages/CaseStudy"));
const HowITest = lazyWithRetry(() => import("./pages/HowITest"));
const BugHunter = lazyWithRetry(() => import("./pages/BugHunter"));
const ApiConsole = lazyWithRetry(() => import("./pages/ApiConsole"));
const Admin = lazyWithRetry(() => import("./pages/Admin"));

const AnalyticsTracker = () => {
  const location = useLocation();
  return <Analytics route={location.pathname} />;
};

const RouteFallback = () => (
  <div
    role="status"
    aria-live="polite"
    className="flex min-h-[60vh] items-center justify-center"
  >
    <span className="sr-only">Loading page…</span>
    <span
      aria-hidden="true"
      className="h-8 w-8 animate-spin rounded-full border-2 border-muted border-t-primary"
    />
  </div>
);

const App = () => (
  <MotionConfig reducedMotion="user">
    <ThemeProvider>
      <LanguageProvider>
        <AvailabilityProvider>
        <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <ScrollToTop />
          <CustomCursor />
          <CommandPalette />
          <AnalyticsTracker />
          <RouteErrorBoundary>
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<Navigate to="/resume" replace />} />
                <Route path="/experience" element={<Navigate to="/resume" replace />} />
                <Route path="/skills" element={<Navigate to="/resume" replace />} />
                <Route path="/portfolio" element={<Navigate to="/projects" replace />} />
                <Route path="/resume" element={<Resume />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/projects" element={<Projects />} />
                <Route path="/projects/:slug" element={<CaseStudy />} />
                <Route path="/how-i-test" element={<HowITest />} />
                <Route path="/bug-hunter" element={<BugHunter />} />
                <Route path="/api-console" element={<ApiConsole />} />
                <Route path="/admin" element={<Admin />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </RouteErrorBoundary>
        </BrowserRouter>
        </TooltipProvider>
        </AvailabilityProvider>
      </LanguageProvider>
    </ThemeProvider>
  </MotionConfig>
);

export default App;
