import { useCallback, useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export interface PwaLifecycleState {
  canInstall: boolean;
  isInstalled: boolean;
  updateAvailable: boolean;
  installApp: () => Promise<void>;
  applyUpdate: () => void;
}

function detectStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    Boolean(nav.standalone) ||
    Boolean(window.matchMedia?.('(display-mode: standalone)').matches)
  );
}

export function usePwaLifecycle(): PwaLifecycleState {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(() => detectStandalone());
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const mq = window.matchMedia?.('(display-mode: standalone)');
    const syncInstalled = () => setIsInstalled(detectStandalone());
    mq?.addEventListener?.('change', syncInstalled);

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      if (!detectStandalone()) {
        setDeferredPrompt(e as BeforeInstallPromptEvent);
      }
    };

    const onAppInstalled = () => {
      setDeferredPrompt(null);
      setIsInstalled(true);
    };

    const onDevForcePwa = (e: Event) => {
      if (!import.meta.env.DEV) return;
      const detail = (e as CustomEvent<{ install?: boolean; update?: boolean }>).detail;
      if (detail?.install) {
        setIsInstalled(false);
        setDeferredPrompt({
          prompt: async () => {},
          userChoice: Promise.resolve({ outcome: 'dismissed', platform: 'dev-test' }),
        } as BeforeInstallPromptEvent);
      }
      if (detail?.update) {
        setWaitingWorker({ postMessage: () => {} } as unknown as ServiceWorker);
      }
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    if (import.meta.env.DEV) {
      window.addEventListener('__pipap_test_pwa_state', onDevForcePwa);
    }

    return () => {
      mq?.removeEventListener?.('change', syncInstalled);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
      if (import.meta.env.DEV) {
        window.removeEventListener('__pipap_test_pwa_state', onDevForcePwa);
      }
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
    if (!import.meta.env.PROD) return;

    let active = true;
    let regRef: ServiceWorkerRegistration | null = null;
    let reloaded = false;

    const onControllerChange = () => {
      if (reloaded) return;
      reloaded = true;
      window.location.reload();
    };
    navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);

    const bindRegistration = (reg: ServiceWorkerRegistration) => {
      regRef = reg;
      if (reg.waiting && navigator.serviceWorker.controller) {
        if (active) setWaitingWorker(reg.waiting);
      }
      reg.addEventListener('updatefound', () => {
        const next = reg.installing;
        if (!next) return;
        next.addEventListener('statechange', () => {
          if (next.state === 'installed' && navigator.serviceWorker.controller && active) {
            setWaitingWorker(reg.waiting ?? next);
          }
        });
      });
    };

    navigator.serviceWorker
      .register('./sw.js', { scope: './' })
      .then((reg) => {
        bindRegistration(reg);
        void reg.update().catch(() => {});
      })
      .catch(() => {
        // SW registration skipped when unsupported/offline
      });

    const onVisibility = () => {
      if (!document.hidden && regRef) {
        void regRef.update().catch(() => {});
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      active = false;
      navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const installApp = useCallback(async () => {
    if (!deferredPrompt) return;
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setIsInstalled(true);
      }
    } catch {
      // User dismissed or browser rejected prompt
    } finally {
      setDeferredPrompt(null);
    }
  }, [deferredPrompt]);

  const applyUpdate = useCallback(() => {
    if (!waitingWorker) return;
    waitingWorker.postMessage({ type: 'SKIP_WAITING' });
  }, [waitingWorker]);

  return {
    canInstall: Boolean(deferredPrompt) && !isInstalled,
    isInstalled,
    updateAvailable: Boolean(waitingWorker),
    installApp,
    applyUpdate,
  };
}
