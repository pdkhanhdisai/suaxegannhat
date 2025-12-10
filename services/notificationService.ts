import { Notification } from '../types';

const NOTIF_KEY = 'fixgo_notifications';

export const notificationService = {
  add: (userId: string, title: string, message: string, type: 'BOOKING' | 'SYSTEM' | 'SOS' = 'SYSTEM', relatedId?: string) => {
    const str = localStorage.getItem(NOTIF_KEY);
    const notifs: Notification[] = str ? JSON.parse(str) : [];

    const newNotif: Notification = {
      id: Date.now().toString() + Math.random().toString(),
      userId,
      title,
      message,
      isRead: false,
      date: new Date().toISOString(),
      type,
      relatedId
    };

    notifs.unshift(newNotif);
    localStorage.setItem(NOTIF_KEY, JSON.stringify(notifs));
  },

  getForUser: (userId: string): Notification[] => {
    const str = localStorage.getItem(NOTIF_KEY);
    if (!str) return [];
    const notifs: Notification[] = JSON.parse(str);
    return notifs.filter(n => n.userId === userId);
  },

  getUnreadCount: (userId: string): number => {
    const str = localStorage.getItem(NOTIF_KEY);
    if (!str) return 0;
    const notifs: Notification[] = JSON.parse(str);
    return notifs.filter(n => n.userId === userId && !n.isRead).length;
  },

  markAsRead: (notifId: string) => {
    const str = localStorage.getItem(NOTIF_KEY);
    if (!str) return;
    let notifs: Notification[] = JSON.parse(str);
    const idx = notifs.findIndex(n => n.id === notifId);
    if (idx !== -1) {
      notifs[idx].isRead = true;
      localStorage.setItem(NOTIF_KEY, JSON.stringify(notifs));
    }
  }
};