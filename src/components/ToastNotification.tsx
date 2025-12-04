import React, { useState, useEffect } from 'react';
import { X, MessageCircle, Bell } from 'lucide-react';
import { socketService } from '../services/socket';

interface Toast {
  id: string;
  type: 'message' | 'notification';
  title: string;
  message: string;
}

export const ToastNotification: React.FC = () => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    const handleNewMessage = (data: any) => {
      const toast: Toast = {
        id: Date.now().toString(),
        type: 'message',
        title: 'Nouveau message',
        message: `${data.expediteurNom}: ${data.contenu.substring(0, 50)}...`
      };
      setToasts(prev => [...prev, toast]);
      setTimeout(() => removeToast(toast.id), 5000);
    };

    const handleNewNotification = (data: any) => {
      const toast: Toast = {
        id: Date.now().toString(),
        type: 'notification',
        title: 'Notification',
        message: data.message
      };
      setToasts(prev => [...prev, toast]);
      setTimeout(() => removeToast(toast.id), 5000);
    };

    socketService.onMessage(handleNewMessage);
    socketService.onNotification(handleNewNotification);

    return () => {
      socketService.removeMessageListener(handleNewMessage);
      socketService.removeNotificationListener(handleNewNotification);
    };
  }, []);

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {toasts.map(toast => (
        <div
          key={toast.id}
          className="bg-white border border-gray-200 rounded-lg shadow-lg p-4 max-w-sm animate-slide-up"
        >
          <div className="flex items-start space-x-3">
            <div className={`p-2 rounded-full ${toast.type === 'message' ? 'bg-blue-100' : 'bg-green-100'}`}>
              {toast.type === 'message' ? (
                <MessageCircle className="h-4 w-4 text-blue-600" />
              ) : (
                <Bell className="h-4 w-4 text-green-600" />
              )}
            </div>
            <div className="flex-1">
              <h4 className="text-sm font-medium text-gray-900">{toast.title}</h4>
              <p className="text-sm text-gray-600 mt-1">{toast.message}</p>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="p-1 hover:bg-gray-100 rounded"
            >
              <X className="h-4 w-4 text-gray-400" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};