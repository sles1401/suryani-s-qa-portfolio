import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from "react";
import {
  DEFAULT_AVAILABILITY,
  isValidAvailabilityMode,
  type AvailabilityStatus,
} from "@/lib/availability";

interface AvailabilityContextType {
  status: AvailabilityStatus;
  setStatus: (next: AvailabilityStatus) => void;
  refreshStatus: () => Promise<void>;
}

const AvailabilityContext = createContext<AvailabilityContextType | undefined>(undefined);

export const AvailabilityProvider = ({ children }: { children: ReactNode }) => {
  const [status, setStatus] = useState<AvailabilityStatus>(DEFAULT_AVAILABILITY);

  const refreshStatus = useCallback(async () => {
    try {
      const res = await fetch("/api/status", { headers: { Accept: "application/json" } });
      if (!res.ok) return;
      const data = (await res.json()) as Partial<AvailabilityStatus>;
      if (isValidAvailabilityMode(data.mode)) {
        setStatus({
          mode: data.mode,
          noteId: typeof data.noteId === "string" ? data.noteId : undefined,
          noteEn: typeof data.noteEn === "string" ? data.noteEn : undefined,
          showCvDownload: data.showCvDownload !== false,
          showProfilePhoto: data.showProfilePhoto !== false,
          updatedAt: typeof data.updatedAt === "string" ? data.updatedAt : undefined,
        });
      }
    } catch {
      // Offline or local Vite dev without serverless functions: keep default.
    }
  }, []);

  useEffect(() => {
    void refreshStatus();
  }, [refreshStatus]);

  return (
    <AvailabilityContext.Provider value={{ status, setStatus, refreshStatus }}>
      {children}
    </AvailabilityContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAvailability = () => {
  const ctx = useContext(AvailabilityContext);
  if (!ctx) {
    throw new Error("useAvailability must be used within AvailabilityProvider");
  }
  return ctx;
};
