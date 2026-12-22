/**
 * THE FORTRESS - HOOK 4/7: useNotifications.js
 * Location: src/hooks/useNotifications.js
 * Logic: Global notification engine for Price Alerts, Order Fills, and Protocol Warnings.
 * Grounding: Public Global Stellar Network ; September 2015 Context
 * Hardening: 
 * - Integrated real-world permission handling for Browser Notifications.
 * - Optimized price-window tracking to prevent memory bloat in long sessions.
 * - Tailored Sonner toast durations for critical vs. informational events.
 */

import { useState, useEffect, useRef, useCallback } from "react";
import { toast } from "sonner";

export async function requestBrowserNotifPermission() {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  if (Notification.permission === 'granted') return 'granted';
  return await Notification.requestPermission();
}

function fireBrowserNotif(title, body) {
  if (typeof window !== 'undefined' && Notification.permission === 'granted') {
    try {
      new Notification(title, { 
        body, 
        icon: '/favicon.ico',
        badge: '/favicon.ico'
      });
    } catch (e) {
      console.error("The Fortress | Browser Notification Failed:", e);
    }
  }
}

const POLL_INTERVAL_MS  = 60000;    // Check every 60s
const PRICE_WINDOW_MS   = 3600000; // 1-hour window for volatility checks
const MOVE_THRESHOLD    = 0.05;      // 5% movement triggers alert

export function useNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount,   setUnreadCount]   = useState(0);
  
  // Persistence refs for state tracking across re-renders
  const priceHistory  = useRef([]); 
  const lastAlertTs   = useRef(0);

  const addNotification = useCallback((notif) => {
    const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const n = { 
      ...notif, 
      id, 
      ts: new Date(),
      read: false 
    };

    setNotifications(prev => [n, ...prev].slice(0, 50)); // Cap at 50 to maintain performance
    setUnreadCount(c => c + 1);

    // 1. External OS Notification
    fireBrowserNotif(notif.title, notif.body);

    // 2. In-App Visual Feedback (Hardened logic)
    switch (notif.type) {
      case 'price_alert':
      case 'volatility':
        toast.warning(notif.title, { description: notif.body, duration: 8000 });
        break;
      case 'order_filled':
        toast.success(notif.title, { description: notif.body, duration: 8000 });
        break;
      case 'yield_warning':
        toast.error(notif.title, { description: notif.body, duration: 10000 });
        break;
      default:
        toast.info(notif.title, { description: notif.body, duration: 6000 });
    }
  }, []);

  const markAllRead = useCallback(() => setUnreadCount(0), []);

  const dismiss = useCallback((id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  useEffect(() => {
    // Note: In production, the 'tick' function consumes real-time prices 
    // from your sorobanClient or external price aggregator.
    const monitorPriceVolatility = (currentPrice) => {
      const now = Date.now();
      
      // Update price history window
      priceHistory.current.push({ ts: now, price: currentPrice });
      priceHistory.current = priceHistory.current.filter(
        pt => now - pt.ts <= PRICE_WINDOW_MS
      );

      const oldest = priceHistory.current[0];
      if (oldest && priceHistory.current.length > 2) {
        const move = (currentPrice - oldest.price) / oldest.price;
        
        // Cooldown: Only alert once every 10 minutes for volatility
        if (Math.abs(move) >= MOVE_THRESHOLD && (now - lastAlertTs.current > 600000)) {
          const dir = move > 0 ? "▲ surged" : "▼ dropped";
          const movePct = (Math.abs(move) * 100).toFixed(2);
          
          addNotification({
            type:  "price_alert",
            title: `Market Volatility: CVT`,
            body:  `Price has ${dir} ${movePct}% in the last hour ($${currentPrice.toFixed(4)})`,
            icon:  "🔔",
          });
          
          lastAlertTs.current = now;
        }
      }
    };

    // Placeholder for actual price feed integration
    const tick = () => {
      // Integration Point: Fetch latest CVT price from Mainnet here
      // const current = await fetchCvtPrice();
      // monitorPriceVolatility(current);
    };

    const interval = setInterval(tick, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [addNotification]);

  return { notifications, unreadCount, markAllRead, dismiss, addNotification };
}