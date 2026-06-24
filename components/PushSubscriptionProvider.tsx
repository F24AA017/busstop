'use client';

import { createContext, ReactNode, useContext, useEffect, useState } from 'react';

interface PushSubscriptionContextValue {
  subscription: PushSubscription | null;
  supported: boolean;
  supportReason: string | null;
  permission: NotificationPermission;
  ready: boolean;
}

const PushSubscriptionContext = createContext<PushSubscriptionContextValue | null>(null);

const VAPID_PUBLIC_KEY = 'BN_QcW805NHt4lhQtk26rOannYOH0ZljteOAQCz3a_3t9-_mASoPHUoDRta48-uIoSbKRMmznTWxby0KLyz9NLk';

function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function usePushSubscription() {
  const context = useContext(PushSubscriptionContext);
  if (!context) {
    throw new Error('usePushSubscription must be used within PushSubscriptionProvider');
  }
  return context;
}

export function PushSubscriptionProvider({ children }: { children: ReactNode }) {
  const [subscription, setSubscription] = useState<PushSubscription | null>(null);
  const [supported, setSupported] = useState<boolean>(false);
  const [supportReason, setSupportReason] = useState<string | null>(null);
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [ready, setReady] = useState<boolean>(false);

  useEffect(() => {
    const initPush = async () => {
      try {
        const hasSW = 'serviceWorker' in navigator;
        const hasPush = 'PushManager' in window;
        const hasNotif = 'Notification' in window;
        const browserSupportsPush = Boolean(hasSW && hasPush && hasNotif);
        setSupported(browserSupportsPush);

        if (!browserSupportsPush) {
          if (!hasNotif) {
            setSupportReason('Notification API is not supported in this browser.');
          } else if (!hasSW) {
            setSupportReason('Service Worker is not supported in this browser.');
          } else if (!hasPush) {
            setSupportReason('PushManager is not supported in this browser.');
          }
          setReady(true);
          return;
        }

        // Service Workerの登録確認
        const registration = await navigator.serviceWorker.register('/sw.js');
        
        // 起動時に現在の通知権限を確認
        setPermission(Notification.permission);

        if (Notification.permission === 'granted') {
          const existingSubscription = await registration.pushManager.getSubscription();
          const pushSubscription =
            existingSubscription ||
            await registration.pushManager.subscribe({
              userVisibleOnly: true,
              applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
            });

          setSubscription(pushSubscription);
        }
      } catch (error) {
        console.error('Push initialization failed:', error);
      } finally {
        setReady(true);
      }
    };

    initPush();
  }, []);

  return (
    <PushSubscriptionContext.Provider value={{ subscription, supported, supportReason, permission, ready }}>
      {children}
    </PushSubscriptionContext.Provider>
  );
}