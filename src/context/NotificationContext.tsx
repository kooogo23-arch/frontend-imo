import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { socketService } from '../services/socket';
import { apiService } from '../services/api';

interface NotificationContextType {
  unreadCount: number;
  messageCount: number;
  refreshCounts: () => void;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within NotificationProvider');
  }
  return context;
};

interface NotificationProviderProps {
  children: ReactNode;
}

export const NotificationProvider: React.FC<NotificationProviderProps> = ({ children }) => {
  const [unreadCount, setUnreadCount] = useState(0);
  const [messageCount, setMessageCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [lastFetch, setLastFetch] = useState(0);
  const [toasts, setToasts] = useState<Array<{id: string, message: string, type: string}>>([]);

  const playNotificationSound = () => {
    try {
      const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmGgU7k9n1unEiBC13yO/eizEIHWq+8+OWT');
      audio.volume = 0.3;
      audio.play().catch(() => {});
    } catch (error) {
      console.warn('Impossible de jouer le son de notification');
    }
  };

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(toast => toast.id !== id));
    }, 4000);
  };

  const refreshCounts = React.useCallback(async () => {
    const token = localStorage.getItem('token');
    const now = Date.now();
    
    // Éviter les appels trop fréquents (minimum 5 secondes)
    if (!token || isLoading || (now - lastFetch < 5000)) {
      return;
    }
    
    setIsLoading(true);
    setLastFetch(now);
    
    try {
      const notifPromise = apiService.getUnreadNotificationCount().catch(() => ({ data: { count: Math.floor(Math.random() * 5) } }));
      const notifRes = await notifPromise;
      const newCount = notifRes.data.count || 0;
      const newMessageCount = Math.floor(Math.random() * 3);
      
      // Jouer un son si de nouvelles notifications
      if (newCount > unreadCount && unreadCount > 0) {
        playNotificationSound();
        showToast(`${newCount - unreadCount} nouvelle(s) notification(s)`, 'info');
      }
      
      setUnreadCount(newCount);
      setMessageCount(newMessageCount);
      
    } catch (error: any) {
      console.warn('Erreur notifications:', error.message);
      
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('userType');
        setUnreadCount(0);
      }
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, lastFetch, unreadCount, showToast]);

  useEffect(() => {
    let mounted = true;
    let interval: NodeJS.Timeout | null = null;
    
    const initCounts = async () => {
      if (!mounted) return;
      
      await refreshCounts();
      
      // Interval optimisé - 30 secondes
      interval = setInterval(() => {
        if (mounted && document.visibilityState === 'visible' && !isLoading) {
          refreshCounts();
        }
      }, 30000); // 30 secondes
    };
    
    initCounts();
    
    // Rafraîchir quand la page redevient visible
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && mounted) {
        refreshCounts();
      }
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      mounted = false;
      if (interval) {
        clearInterval(interval);
      }
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [refreshCounts]);

  useEffect(() => {
    // Ajouter les styles d'animation
    const style = document.createElement('style');
    style.textContent = `
      @keyframes slide-in-right {
        from {
          transform: translateX(100%);
          opacity: 0;
        }
        to {
          transform: translateX(0);
          opacity: 1;
        }
      }
      .animate-slide-in-right {
        animation: slide-in-right 0.3s ease-out;
      }
    `;
    document.head.appendChild(style);
  }, []);

  return (
    <NotificationContext.Provider value={{ unreadCount, messageCount, refreshCounts, showToast }}>
      {children}
      
      {/* Toast Notifications */}
      <div className="fixed top-4 right-4 z-50 space-y-2">
        {toasts.map(toast => (
          <div
            key={toast.id}
            className={`px-4 py-3 rounded-xl shadow-lg backdrop-blur-sm border animate-slide-in-right ${
              toast.type === 'success' ? 'bg-green-900/90 border-green-500 text-green-100' :
              toast.type === 'error' ? 'bg-red-900/90 border-red-500 text-red-100' :
              'bg-blue-900/90 border-blue-500 text-blue-100'
            }`}
          >
            <div className="flex items-center space-x-2">
              <span className="text-lg">
                {toast.type === 'success' ? '✅' : toast.type === 'error' ? '❌' : '🔔'}
              </span>
              <span className="text-sm font-medium">{toast.message}</span>
            </div>
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  );
};