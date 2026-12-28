import { lazy, Suspense } from "react";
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

const Resume = lazy(() => import("./pages/Resume"));
const Contact = lazy(() => import("./pages/Contact"));
const Projects = lazy(() => import("./pages/Projects"));
const CaseStudy = lazy(() => import("./pages/CaseStudy"));
const HowITest = lazy(() => import("./pages/HowITest"));
const BugHunter = lazy(() => import("./pages/BugHunter"));
const ApiConsole = lazy(() => import("./pages/ApiConsole"));
const Admin = lazy(() => import("./pages/Admin"));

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
        </BrowserRouter>
        </TooltipProvider>
        </AvailabilityProvider>
      </LanguageProvider>
    </ThemeProvider>
  </MotionConfig>
);

export default App;
