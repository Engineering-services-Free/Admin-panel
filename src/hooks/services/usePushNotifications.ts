import { useCallback, useEffect, useState } from "react";

import {
  getPushPublicKey,
  removePushSubscription,
  savePushSubscription,
  type PushSubscriptionPayload,
} from "@/api/push-subscription.api";

export type PushNotificationStatus =
  | "checking"
  | "unsupported"
  | "denied"
  | "disabled"
  | "enabled";

function isPushSupported(): boolean {
  return (
    window.isSecureContext &&
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window
  );
}

function decodeApplicationServerKey(value: string): Uint8Array<ArrayBuffer> {
  const encoded = value.trim();
  if (!/^[A-Za-z0-9_-]+={0,2}$/.test(encoded)) {
    throw new Error("The server returned an invalid VAPID public key.");
  }

  const unpadded = encoded.replace(/=+$/, "");
  if (unpadded.length % 4 === 1) {
    throw new Error("The server returned an invalid VAPID public key.");
  }

  const normalized = unpadded.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
  const decoded = window.atob(padded);
  const bytes = new Uint8Array(new ArrayBuffer(decoded.length));
  for (let index = 0; index < decoded.length; index += 1) {
    bytes[index] = decoded.charCodeAt(index);
  }

  const canonical = window
    .btoa(decoded)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
  if (
    canonical !== unpadded ||
    bytes.length !== 65 ||
    bytes[0] !== 4
  ) {
    throw new Error(
      "The server returned a VAPID key that is not an uncompressed P-256 public key.",
    );
  }

  return bytes;
}

function toSubscriptionPayload(
  subscription: PushSubscription,
): PushSubscriptionPayload {
  const value = subscription.toJSON();
  const p256dh = value.keys?.p256dh;
  const auth = value.keys?.auth;

  if (!value.endpoint || !p256dh || !auth) {
    throw new Error("The browser returned an incomplete push subscription.");
  }

  return {
    endpoint: value.endpoint,
    expirationTime: value.expirationTime ?? null,
    keys: { p256dh, auth },
  };
}

export function usePushNotifications() {
  const supported = isPushSupported();
  const [status, setStatus] = useState<PushNotificationStatus>(() => {
    if (!supported) {
      return "unsupported";
    }
    return Notification.permission === "denied" ? "denied" : "checking";
  });
  const [isBusy, setIsBusy] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    if (!supported) {
      return () => {
        active = false;
      };
    }

    if (Notification.permission === "denied") {
      return () => {
        active = false;
      };
    }

    navigator.serviceWorker
      .getRegistration()
      .then(async (registration) => {
        const subscription = await registration?.pushManager.getSubscription();
        if (active) {
          setStatus(subscription ? "enabled" : "disabled");
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setStatus("disabled");
          setStatusError(
            error instanceof Error
              ? error.message
              : "Could not check this device's push subscription.",
          );
        }
      });

    return () => {
      active = false;
    };
  }, [supported]);

  const enablePushNotifications = useCallback(async () => {
    if (!supported) {
      throw new Error("Push notifications are not supported by this browser.");
    }

    setStatusError(null);
    setIsBusy(true);
    try {
      let permission = Notification.permission;
      if (permission === "default") {
        permission = await Notification.requestPermission();
      }

      if (permission !== "granted") {
        setStatus(permission === "denied" ? "denied" : "disabled");
        const error = new Error(
          permission === "denied"
            ? "Allow notifications in your browser settings to enable push alerts."
            : "Notification permission was not granted.",
        );
        setStatusError(error.message);
        throw error;
      }

      const registration = await navigator.serviceWorker.ready;
      const existingSubscription =
        await registration.pushManager.getSubscription();
      const subscription =
        existingSubscription ??
        (await (async () => {
          const publicKey = await getPushPublicKey();
          return registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: decodeApplicationServerKey(publicKey),
          });
        })());

      await savePushSubscription(toSubscriptionPayload(subscription));
      setStatus("enabled");
      setStatusError(null);
    } catch (error) {
      setStatus(Notification.permission === "denied" ? "denied" : "disabled");
      setStatusError(
        error instanceof Error
          ? error.message
          : "Could not enable push notifications.",
      );
      throw error;
    } finally {
      setIsBusy(false);
    }
  }, [supported]);

  const disablePushNotifications = useCallback(async () => {
    if (!supported) {
      return;
    }

    setStatusError(null);
    setIsBusy(true);
    try {
      const registration = await navigator.serviceWorker.getRegistration();
      const subscription = await registration?.pushManager.getSubscription();

      if (!subscription) {
        setStatus("disabled");
        return;
      }

      try {
        await removePushSubscription(subscription.endpoint);
      } catch (error) {
        await subscription.unsubscribe();
        setStatus("disabled");
        setStatusError(
          error instanceof Error
            ? error.message
            : "Could not remove the server push subscription.",
        );
        throw error;
      }

      await subscription.unsubscribe();
      setStatus("disabled");
    } finally {
      setIsBusy(false);
    }
  }, [supported]);

  return {
    status,
    statusError,
    isBusy,
    supported,
    enablePushNotifications,
    disablePushNotifications,
  };
}
