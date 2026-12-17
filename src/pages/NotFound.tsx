import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageLayout from "@/components/layout/PageLayout";
import { useLanguage } from "@/contexts/LanguageContext";
import { usePageMeta } from "@/hooks/use-page-meta";

const NotFound = () => {
  const location = useLocation();
  const { t } = useLanguage();

  usePageMeta({
    title: t(
      "Halaman Tidak Ditemukan | Suryani Lestari",
      "Page Not Found | Suryani Lestari"
    ),
    description: t(
      "Halaman yang Anda cari tidak ditemukan atau telah dipindahkan.",
      "The page you are looking for could not be found or has been moved."
    ),
    path: location.pathname,
  });

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <PageLayout>
      <section className="flex min-h-[70vh] items-center justify-center py-20">
        <div className="container mx-auto px-6 text-center">
          <p className="font-mono text-sm font-medium text-primary mb-3">404</p>
          <h1 className="font-display text-3xl md:text-4xl font-semibold text-foreground mb-4">
            {t("Halaman tidak ditemukan", "Page not found")}
          </h1>
          <p className="text-muted-foreground max-w-md mx-auto mb-8">
            {t(
              "Maaf, rute yang Anda buka tidak tersedia atau sudah dipindahkan.",
              "Sorry, the route you requested is unavailable or has been moved."
            )}
          </p>
          <Button asChild>
            <Link to="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              {t("Kembali ke Beranda", "Return to Home")}
            </Link>
          </Button>
        </div>
      </section>
    </PageLayout>
  );
};

export default NotFound;
