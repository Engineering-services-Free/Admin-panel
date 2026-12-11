import { Download, LoaderCircle, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { notifyError } from "@/lib/notify";
import { usePwa } from "./PwaContext";
import type { PushNotificationStatus } from "@/hooks/services/usePushNotifications";

interface PwaInfoSectionProps {
  pushStatus: PushNotificationStatus;
  pushBusy: boolean;
  pushSupported: boolean;
  pushError: string | null;
  onEnablePush: () => Promise<void>;
  onDisablePush: () => Promise<void>;
}

function getInstallInstructions(): string {
  const userAgent = navigator.userAgent;
  const isIos =
    /iPhone|iPad|iPod/i.test(userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  if (isIos) {
    return "Open this page in Safari, tap Share, then choose Add to Home Screen.";
  }
  if (/Android/i.test(userAgent)) {
    return "In Chrome, open the menu (⋮) and choose Install app or Add to Home screen.";
  }
  if (/Edg\//i.test(userAgent)) {
    return "In Microsoft Edge, open the Apps menu and choose Install this site as an app.";
  }
  if (
    /Safari/i.test(userAgent) &&
    !/(Chrome|CriOS|Edg)/i.test(userAgent)
  ) {
    return "In Safari on macOS Sonoma or later, choose File > Add to Dock.";
  }
  if (/(Chrome|Chromium)/i.test(userAgent)) {
    return "Use the install icon in the address bar, or open the browser menu and choose Install app.";
  }
  return "This browser does not expose a PWA install prompt. Try Chrome or Edge on desktop, or Safari on iOS.";
}

export function PwaInfoSection({
  pushStatus,
  pushBusy,
  pushSupported,
  pushError,
  onEnablePush,
  onDisablePush,
}: PwaInfoSectionProps) {
  const {
    isInstalled,
    canInstall,
    offlineReady,
    needRefresh,
    isUpdating,
    installApp,
    updateApp,
  } = usePwa();

  const handleInstall = async () => {
    if (!canInstall) {
      return;
    }

    try {
      await installApp();
    } catch (error) {
      notifyError(error, "Could not start the app installation.");
    }
  };

  const handleEnablePush = async () => {
    try {
      await onEnablePush();
    } catch (error) {
      notifyError(error, "Could not enable push notifications.");
    }
  };

  const handleDisablePush = async () => {
    try {
      await onDisablePush();
    } catch (error) {
      notifyError(error, "Could not disable push notifications.");
    }
  };

  const handleUpdate = async () => {
    try {
      await updateApp();
    } catch (error) {
      notifyError(error, "Could not update the Admin Panel.");
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h3 id="admin-app-heading" className="font-semibold">
          Admin app
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Install the Admin Panel and manage device notifications.
        </p>
      </div>

      <section className="space-y-3 rounded-lg border p-4">
        <div>
          <h4 className="font-medium">Install this app</h4>
          <p className="mt-1 text-sm text-muted-foreground">
            {isInstalled
              ? "The Admin Panel is installed on this device."
              : getInstallInstructions()}
          </p>
        </div>
        {canInstall && !isInstalled && (
          <Button
            type="button"
            className="w-full"
            onClick={() => void handleInstall()}
          >
            <Download />
            Install Admin Panel
          </Button>
        )}
      </section>

      {offlineReady && (
        <p className="text-xs text-muted-foreground">
          The application shell is available offline. Live data and server
          operations still require a connection.
        </p>
      )}

      {needRefresh && (
        <section
          role="status"
          aria-live="polite"
          className="space-y-3 rounded-lg border p-4"
        >
          <div>
            <h4 className="font-medium">New version available</h4>
            <p className="mt-1 text-sm text-muted-foreground">
              Update the Admin Panel to use the latest version.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            className="w-full"
            aria-label={isUpdating ? "Updating Admin Panel" : "Update now"}
            disabled={isUpdating}
            onClick={() => void handleUpdate()}
          >
            {isUpdating ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <RefreshCw className="size-4" />
            )}
            {isUpdating ? "Updating..." : "Update now"}
          </Button>
        </section>
      )}

      <section className="space-y-3 rounded-lg border p-4">
        <div>
          <h4 className="font-medium">Push notifications</h4>
          <p className="mt-1 text-sm text-muted-foreground">
            {pushStatus === "enabled"
              ? "This device is subscribed to new career application alerts."
              : pushStatus === "denied"
                ? "Notifications are blocked. Allow them for this site in your browser settings."
                : pushStatus === "unsupported"
                  ? "This browser or connection does not support Web Push."
                  : pushStatus === "checking"
                    ? "Checking this device..."
                    : "Permission is requested only when you choose to enable alerts."}
          </p>
        </div>
        {pushError && (
          <p role="alert" className="text-sm text-destructive">
            {pushError}
          </p>
        )}
        {pushSupported && pushStatus !== "checking" && (
          <Button
            type="button"
            variant={pushStatus === "enabled" ? "outline" : "default"}
            className="w-full"
            disabled={
              pushBusy ||
              pushStatus === "denied" ||
              pushStatus === "unsupported"
            }
            onClick={() =>
              void (pushStatus === "enabled"
                ? handleDisablePush()
                : handleEnablePush())
            }
          >
            {pushStatus === "enabled"
              ? "Disable push notifications"
              : "Enable push notifications"}
          </Button>
        )}
        <p className="text-xs text-muted-foreground">
          Push alerts contain no applicant details. Open the Admin Panel to
          review the application and its in-app notification.
        </p>
      </section>
    </div>
  );
}
