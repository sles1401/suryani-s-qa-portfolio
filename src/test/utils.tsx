import { ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { AvailabilityProvider } from "@/contexts/AvailabilityContext";
import { TooltipProvider } from "@/components/ui/tooltip";

export const AllProviders = ({
  children,
  route = "/",
}: {
  children: ReactNode;
  route?: string;
}) => (
  <ThemeProvider>
    <LanguageProvider>
      <AvailabilityProvider>
        <TooltipProvider>
          <MemoryRouter
            initialEntries={[route]}
            future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
          >
            {children}
          </MemoryRouter>
        </TooltipProvider>
      </AvailabilityProvider>
    </LanguageProvider>
  </ThemeProvider>
);