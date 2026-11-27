import React, { useState } from "react";
import { usePWA } from "@/hooks/usePWA";
import {
  WifiOff,
  Download,
  RefreshCw,
  X,
  Share,
  PlusSquare,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

/**
 * Subtle Offline Status Indicator
 * Appears when network connection is lost, informing users without blocking browsing.
 */
export function PWAOfflineBanner() {
  const { isOnline, setOnline, reconnect } = usePWA();
  const [dismissed, setDismissed] = useState(false);

  // Proactively attempt to reconnect every 4s while in offline mode
  React.useEffect(() => {
    if (!isOnline) {
      const timer = setInterval(() => {
        reconnect();
      }, 4000);
      return () => clearInterval(timer);
    }
    return undefined;
  }, [isOnline, reconnect]);

  if (isOnline || dismissed) return null;

  return (
    <div className="sticky top-0 z-50 bg-ink text-ink-foreground px-4 py-1.5">
      <div className="container-page flex items-center justify-between gap-2 text-xs font-semibold">
        <div className="flex items-center gap-2 truncate">
          <WifiOff className="size-4 shrink-0" />
          <span className="truncate">
            <strong>Offline Mode:</strong> You are browsing cached catalog data. Online connectivity is required to place orders or refresh live ERP prices.
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setOnline(true);
              setDismissed(true);
            }}
            className="rounded-md bg-ink-foreground px-2.5 py-1 text-[11px] font-medium text-ink transition-opacity hover:opacity-90 cursor-pointer"
          >
            Switch to Online Mode
          </button>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            className="rounded-md p-1 hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
            aria-label="Dismiss offline notice"
          >
            <X className="size-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Service Worker Update Notification Banner
 * Prompts user to refresh when a new version of the app is available.
 */
export function PWAUpdateBanner() {
  const { needRefresh, updateServiceWorker } = usePWA();

  if (!needRefresh) return null;

  return (
    <div className="fixed bottom-20 xl:bottom-6 right-4 z-50 max-w-sm rounded-lg border border-border bg-popover p-4 text-foreground shadow-lift animate-fade-up">
      <div className="flex items-start gap-3">
        <div className="grid size-9 place-items-center rounded-md bg-primary text-white shrink-0 ">
          <Sparkles className="size-4.5" />
        </div>
        <div className="space-y-1 min-w-0">
          <h4 className="text-sm font-medium text-foreground">Update available</h4>
          <p className="text-xs text-muted-foreground leading-relaxed">
            A new version of Lasertronics E-Shop has been deployed.
          </p>
          <div className="pt-2 flex items-center gap-2">
            <button
              type="button"
              onClick={updateServiceWorker}
              className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-white hover:bg-primary-dark transition-all"
            >
              <RefreshCw className="size-3" />
              Update Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Floating Install App Prompt Card
 * Displays when the browser fires beforeinstallprompt and user hasn't dismissed it.
 */
export function PWAInstallBanner() {
  const { isInstallable, isStandalone, triggerInstall, dismissInstall } = usePWA();
  const [isInstalling, setIsInstalling] = useState(false);

  if (!isInstallable || isStandalone) return null;

  const handleInstall = async () => {
    setIsInstalling(true);
    await triggerInstall();
    setIsInstalling(false);
  };

  return (
    <div className="fixed bottom-20 xl:bottom-6 left-4 z-40 max-w-sm rounded-lg border border-border bg-popover p-4 text-foreground shadow-lift animate-fade-up">
      <div className="flex items-start gap-3">
        <img
          src="/icon-192.png"
          alt="Lasertronics App"
          className="size-11 rounded-md object-cover shrink-0"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-foreground truncate">
              Install Lasertronics App
            </span>
            <button
              type="button"
              onClick={() => dismissInstall(7)}
              className="rounded-full p-0.5 text-muted-foreground hover:text-muted-foreground"
              title="Dismiss for 7 days"
            >
              <X className="size-3.5" />
            </button>
          </div>
          <p className="mt-0.5 text-[11px] text-muted-foreground leading-snug">
            Faster loading, offline catalog access, and home screen launch.
          </p>
          <div className="mt-2.5 flex items-center gap-2">
            <button
              type="button"
              onClick={handleInstall}
              disabled={isInstalling}
              className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-white hover:bg-primary-dark active:translate-y-px transition-all"
            >
              <Download className="size-3" />
              Install
            </button>
            <button
              type="button"
              onClick={() => dismissInstall(7)}
              className="rounded-md px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              Maybe later
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Reusable Install App Button with iOS Fallback Modal
 */
export function PWAInstallButton({
  className = "",
  variant = "pill",
}: {
  className?: string;
  variant?: "pill" | "icon" | "card";
}) {
  const { isInstallable, isStandalone, triggerInstall } = usePWA();
  const [iosModalOpen, setIosModalOpen] = useState(false);

  if (isStandalone) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await triggerInstall();
    } else {
      // If native prompt is not available (e.g. iOS Safari or already handled), show guide dialog
      setIosModalOpen(true);
    }
  };

  return (
    <>
      {variant === "icon" ? (
        <button
          type="button"
          onClick={handleClick}
          title="Install Lasertronics PWA"
          aria-label="Install Lasertronics PWA"
          className={`grid size-9 sm:size-10 place-items-center rounded-md border border-input bg-surface text-foreground transition-colors hover:border-primary hover:text-primary active:translate-y-px ${className}`}
        >
          <Download className="size-4 sm:size-4.5" />
        </button>
      ) : variant === "card" ? (
        <button
          type="button"
          onClick={handleClick}
          className={`flex w-full items-center justify-between rounded-md bg-primary p-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-dark ${className}`}
        >
          <span className="flex items-center gap-2">
            <Download className="size-4" /> Install Lasertronics App
          </span>
          <span className="text-[10px] rounded-sm bg-white/20 px-1.5 py-0.5">PWA</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          className={`inline-flex items-center gap-1.5 rounded-md border border-input bg-surface px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary hover:text-primary active:translate-y-px ${className}`}
        >
          <Download className="size-3.5" />
          <span>Install App</span>
        </button>
      )}

      {/* iOS & Browser Fallback Guide Dialog */}
      <Dialog open={iosModalOpen} onOpenChange={setIosModalOpen}>
        <DialogContent className="max-w-md rounded-lg bg-popover border border-border shadow-lift p-6">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-2">
              <img
                src="/icon-192.png"
                alt="Lasertronics E-Shop"
                className="size-12 rounded-md object-cover "
              />
              <div>
                <DialogTitle className="text-base font-medium text-foreground">
                  Install Lasertronics E-Shop
                </DialogTitle>
                <p className="text-xs text-muted-foreground">
                  Add to your home screen for quick access & offline browsing.
                </p>
              </div>
            </div>
          </DialogHeader>

          <div className="space-y-4 pt-2 text-xs text-muted-foreground">
            <div className="rounded-md bg-muted border border-border p-3.5 space-y-2.5">
              <span className="font-medium text-foreground block text-xs">
                On iPhone & iPad (Safari):
              </span>
              <ol className="list-decimal list-inside space-y-1.5 text-muted-foreground">
                <li className="flex items-center gap-1.5">
                  <span>1. Tap the Share button</span>
                  <Share className="size-3.5 text-primary inline shrink-0" />
                  <span>in the bottom toolbar.</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <span>2. Scroll down and tap</span>
                  <strong className="text-foreground">Add to Home Screen</strong>
                  <PlusSquare className="size-3.5 text-muted-foreground inline shrink-0" />.
                </li>
                <li>3. Tap <strong>Add</strong> in the top right corner.</li>
              </ol>
            </div>

            <div className="rounded-md bg-muted border border-border p-3.5 space-y-2.5">
              <span className="font-medium text-foreground block text-xs">
                On Android (Chrome / Edge / Samsung Internet):
              </span>
              <p className="text-muted-foreground">
                Tap the three dots (<strong>⋮</strong>) in the browser toolbar, then tap <strong>Install App</strong> or <strong>Add to Home Screen</strong>.
              </p>
            </div>

            <div className="rounded-md bg-muted border border-border p-3.5 space-y-2.5">
              <span className="font-medium text-foreground block text-xs">
                On Desktop (Chrome, Edge, Brave):
              </span>
              <p className="text-muted-foreground">
                Click the <strong>Install</strong> icon in the right side of the URL address bar.
              </p>
            </div>
          </div>

          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={() => setIosModalOpen(false)}
              className="rounded-md bg-primary px-5 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-dark"
            >
              Got it
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
