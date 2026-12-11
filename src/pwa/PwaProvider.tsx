import { useEffect, useRef, useState, type ReactNode } from "react";
import { useRegisterSW } from "virtual:pwa-register/react";
import { PwaContext, usePwa } from "./PwaContext";

interface BeforeInstallPrompt extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

function isStandaloneDisplay(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    Reflect.get(navigator, "standalone") === true
  );
}

export function PwaProvider({ children }: { children: ReactNode }) {
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);
  const [isInstalled, setIsInstalled] = useState(isStandaloneDisplay);
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPrompt | null>(null);
  const [registrationError, setRegistrationError] = useState<string | null>(
    null,
  );
  const [isUpdating, setIsUpdating] = useState(false);
  const updateInProgress = useRef(false);
  const {
    needRefresh: [needRefresh],
    offlineReady: [offlineReady],
    updateServiceWorker,
  } = useRegisterSW({
    immediate: true,
    onRegisterError: (error) => {
      setRegistrationError(
        error instanceof Error
          ? error.message
          : "The service worker could not be registered.",
      );
    },
  });

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPrompt);
    };
    const handleInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
    };
    const displayMode = window.matchMedia("(display-mode: standalone)");
    const handleDisplayModeChange = () => {
      setIsInstalled(isStandaloneDisplay());
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    window.addEventListener(
      "beforeinstallprompt",
      handleBeforeInstallPrompt,
    );
    window.addEventListener("appinstalled", handleInstalled);
    displayMode.addEventListener("change", handleDisplayModeChange);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt,
      );
      window.removeEventListener("appinstalled", handleInstalled);
      displayMode.removeEventListener("change", handleDisplayModeChange);
    };
  }, []);

  const installApp = async (): Promise<boolean> => {
    if (!installPrompt) {
      return false;
    }

    setInstallPrompt(null);
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;

    if (choice.outcome === "accepted") {
      setIsInstalled(true);
      return true;
    }

    return false;
  };

  const updateApp = async (): Promise<void> => {
    if (!needRefresh || updateInProgress.current) {
      return;
    }

    updateInProgress.current = true;
    setIsUpdating(true);
    try {
      await updateServiceWorker(true);
    } catch (error) {
      updateInProgress.current = false;
      setIsUpdating(false);
      throw error;
    }
  };

  return (
    <PwaContext.Provider
      value={{
        isOnline,
        isInstalled,
        canInstall: installPrompt !== null,
        offlineReady,
        needRefresh,
        isUpdating,
        registrationError,
        installApp,
        updateApp,
      }}
    >
      {children}
    </PwaContext.Provider>
  );
}

export function PwaStatusBanner() {
  const { isOnline, registrationError } = usePwa();

  if (isOnline && !registrationError) {
    return null;
  }

  return (
    <div
      role={registrationError ? "alert" : "status"}
      className={
        registrationError
          ? "border-b border-destructive/30 bg-destructive/10 px-4 py-2 text-sm text-destructive sm:px-6"
          : "border-b border-amber-500/30 bg-amber-500/10 px-4 py-2 text-sm text-amber-900 dark:text-amber-100 sm:px-6"
      }
    >
      {registrationError
        ? `Offline app support could not start: ${registrationError}`
        : "You are offline. Live data and server changes are unavailable; reconnect to sync safely."}
    </div>
  );
}
