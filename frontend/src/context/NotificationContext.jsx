import { useCallback, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { NotificationContext } from './notificationContextValue';

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);

  const dismiss = useCallback((id) => {
    setNotifications((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback(
    (message, type = 'info', duration = 4500) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setNotifications((prev) => [...prev, { id, message, type }]);
      if (duration > 0) {
        setTimeout(() => dismiss(id), duration);
      }
    },
    [dismiss]
  );

  const value = {
    notifySuccess: (msg) => notify(msg, 'success'),
    notifyError: (msg) => notify(msg, 'error'),
    notifyInfo: (msg) => notify(msg, 'info'),
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
      >
        {notifications.map((item) => {
          const styles =
            item.type === 'success'
              ? 'border-emerald-200 bg-white text-slate-800'
              : item.type === 'error'
              ? 'border-red-200 bg-white text-slate-800'
              : 'border-blue-200 bg-white text-slate-800';
          const Icon =
            item.type === 'success'
              ? CheckCircle2
              : item.type === 'error'
              ? AlertCircle
              : Info;
          const iconColor =
            item.type === 'success'
              ? 'text-[#16A34A]'
              : item.type === 'error'
              ? 'text-[#DC2626]'
              : 'text-[#2563EB]';

          return (
            <div
              key={item.id}
              className={`flex items-start gap-3 rounded-lg border p-3.5 shadow-md ${styles}`}
              role="status"
            >
              <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${iconColor}`} />
              <p className="flex-1 text-sm font-medium leading-snug">{item.message}</p>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                aria-label="Dismiss notification"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </NotificationContext.Provider>
  );
};
