import { createContext, useContext } from "react";

export interface PwaContextValue {
  isOnline: boolean;
  isInstalled: boolean;
  canInstall: boolean;
  offlineReady: boolean;
  needRefresh: boolean;
  isUpdating: boolean;
  registrationError: string | null;
  installApp: () => Promise<boolean>;
  updateApp: () => Promise<void>;
}

export const PwaContext = createContext<PwaContextValue | null>(null);

export function usePwa(): PwaContextValue {
  const context = useContext(PwaContext);
  if (!context) {
    throw new Error("usePwa must be used inside PwaProvider");
  }
  return context;
}
