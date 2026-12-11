import {
  Bell,
  BriefcaseBusiness,
  Menu,
  Moon,
  Sun,
  Trash2,
} from "lucide-react";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "@/auth/AuthProvider";
import { usePushNotifications } from "@/hooks/services/usePushNotifications";
import { useTheme } from "@/providers/ThemeProvider";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  useClearAllNotifications,
  useClearNotification,
  useMarkNotificationRead,
  useNotifications,
} from "@/hooks/services/useNotifications";
import { notifyError } from "@/lib/notify";
import { PwaInfoSection } from "@/pwa/PwaControls";

interface HeaderProps {
  onMenuClick: () => void;
  adminPanelOpen: boolean;
  onAdminPanelOpenChange: (open: boolean) => void;
}

export function Header({
  onMenuClick,
  adminPanelOpen,
  onAdminPanelOpenChange,
}: HeaderProps) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const pushNotifications = usePushNotifications();
  const navigate = useNavigate();
  const notificationsQuery = useNotifications();
  const refetchNotifications = notificationsQuery.refetch;
  const markReadMutation = useMarkNotificationRead();
  const clearNotificationMutation = useClearNotification();
  const clearAllNotificationsMutation = useClearAllNotifications();
  const notifications = notificationsQuery.data?.data ?? [];
  const unreadCount = notificationsQuery.data?.unreadCount ?? 0;

  useEffect(() => {
    if (adminPanelOpen) {
      void refetchNotifications();
    }
  }, [adminPanelOpen, refetchNotifications]);

  const handleNotificationClick = async (
    notificationId: string,
    readAt: string | null,
  ) => {
    try {
      if (!readAt) {
        await markReadMutation.mutateAsync(notificationId);
      }
      onAdminPanelOpenChange(false);
      navigate("/applicants");
    } catch (error) {
      notifyError(error, "Could not mark the notification as read.");
    }
  };

  const handleClearNotification = async (notificationId: string) => {
    try {
      await clearNotificationMutation.mutateAsync(notificationId);
    } catch (error) {
      notifyError(error, "Could not clear the notification.");
    }
  };

  const handleClearAllNotifications = async () => {
    try {
      await clearAllNotificationsMutation.mutateAsync();
    } catch (error) {
      notifyError(error, "Could not clear notifications.");
    }
  };

  const handleLogout = async () => {
    try {
      await pushNotifications.disablePushNotifications();
    } catch (error) {
      notifyError(
        error,
        "Push alerts could not be removed from this device. Logging out anyway.",
      );
    }

    logout();
  };

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b bg-background px-4 sm:px-6">
      {/* Left side */}
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          <Menu className="size-5" />
        </Button>

        <div>
          <h2 className="text-lg font-semibold">Dashboard</h2>
        </div>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-2">
        <Sheet
          open={adminPanelOpen}
          onOpenChange={onAdminPanelOpenChange}
        >
          <Button
            variant="ghost"
            size="icon"
            aria-label={
              unreadCount
                ? `Notifications, ${unreadCount} unread`
                : "Notifications"
            }
            onClick={() => onAdminPanelOpenChange(true)}
            className="relative"
          >
            <Bell className="size-4" />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold text-destructive-foreground">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </Button>
          <SheetContent side="right" className="w-full sm:max-w-md">
            <SheetHeader>
              <SheetTitle>Notifications</SheetTitle>
              <SheetDescription>
                Recent career application activity and Admin app settings.
              </SheetDescription>
            </SheetHeader>

            <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
              <section aria-labelledby="admin-notifications-heading">
                <div className="flex items-center justify-between gap-2">
                  <h3
                    id="admin-notifications-heading"
                    className="font-semibold"
                  >
                    Notifications
                  </h3>
                  {notifications.length > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={clearAllNotificationsMutation.isPending}
                      onClick={() => void handleClearAllNotifications()}
                    >
                      <Trash2 className="size-4" />
                      Clear all
                    </Button>
                  )}
                </div>

                {notificationsQuery.isLoading ? (
                  <p className="py-8 text-center text-sm text-muted-foreground">
                    Loading notifications...
                  </p>
                ) : notificationsQuery.isError ? (
                  <div className="space-y-3 py-8 text-center">
                    <p className="text-sm text-destructive">
                      Could not load notifications.
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => void notificationsQuery.refetch()}
                    >
                      Try again
                    </Button>
                  </div>
                ) : notifications.length === 0 ? (
                  <p className="py-8 text-center text-sm text-muted-foreground">
                    You’re all caught up.
                  </p>
                ) : (
                  <ul className="divide-y">
                    {notifications.map((notification) => (
                      <li
                        key={notification.id}
                        className="flex items-start gap-1"
                      >
                        <button
                          type="button"
                          className="flex min-w-0 flex-1 items-start gap-3 py-4 text-left hover:bg-muted/60 disabled:opacity-60"
                          disabled={
                            markReadMutation.isPending ||
                            clearNotificationMutation.isPending ||
                            clearAllNotificationsMutation.isPending
                          }
                          onClick={() =>
                            void handleNotificationClick(
                              notification.id,
                              notification.readAt,
                            )
                          }
                        >
                          <span className="mt-0.5 rounded-full bg-primary/10 p-2 text-primary">
                            <BriefcaseBusiness className="size-4" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center justify-between gap-2">
                              <span className="truncate text-sm font-medium">
                                New application: {notification.jobTitle}
                              </span>
                              {!notification.readAt && (
                                <span
                                  aria-label="Unread"
                                  className="size-2 shrink-0 rounded-full bg-primary"
                                />
                              )}
                            </span>
                            <span className="mt-1 block text-sm text-muted-foreground">
                              {notification.applicantName}
                            </span>
                            <span className="mt-1 block text-xs text-muted-foreground">
                              {new Date(notification.createdAt).toLocaleString()}
                            </span>
                          </span>
                        </button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Clear notification for ${notification.applicantName}`}
                          title="Clear notification"
                          disabled={
                            clearNotificationMutation.isPending ||
                            clearAllNotificationsMutation.isPending
                          }
                          onClick={() =>
                            void handleClearNotification(notification.id)
                          }
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section
                aria-labelledby="admin-app-heading"
                className="mt-6 border-t pt-5"
              >
                <PwaInfoSection
                  pushStatus={pushNotifications.status}
                  pushBusy={pushNotifications.isBusy}
                  pushSupported={pushNotifications.supported}
                  pushError={pushNotifications.statusError}
                  onEnablePush={pushNotifications.enablePushNotifications}
                  onDisablePush={pushNotifications.disablePushNotifications}
                />
              </section>
            </div>
          </SheetContent>
        </Sheet>

        {/* Theme toggle */}
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          aria-label={
            theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
          }
        >
          {theme === "dark" ? (
            <Sun className="size-4" />
          ) : (
            <Moon className="size-4" />
          )}
        </Button>

        <Separator orientation="vertical" className="hidden h-6 sm:block" />

        {/* Profile */}
        <DropdownMenu>
          <DropdownMenuTrigger>
            <Button variant="ghost" className="gap-2 px-2">
              <Avatar className="size-8">
                <AvatarFallback>AD</AvatarFallback>
              </Avatar>

              <div className="hidden text-left sm:block">
                <p className="text-sm font-medium">{user?.email || "Admin"}</p>

                <p className="text-xs text-muted-foreground">
                  {user?.role || "Administrator"}
                </p>
              </div>
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem
              onClick={() => navigate("/change-password")}
              className="cursor-pointer"
            >
              Change Password
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={() => void handleLogout()}
              className="cursor-pointer"
            >
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
