import React, { useState, useEffect } from 'react';
import { X, Bell, MessageCircle, Package, Trash2, CheckCheck } from 'lucide-react';
import { Notification } from '../types';
import { apiService } from '../services/api';
import { useNotifications } from '../context/NotificationContext';

interface NotificationPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationPanel: React.FC<NotificationPanelProps> = ({ isOpen, onClose }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const { refreshCounts } = useNotifications();

  useEffect(() => {
    if (isOpen) {
      loadNotifications();
    }
  }, [isOpen]);

  const loadNotifications = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setNotifications([]);
      setLoading(false);
      return;
    }
    
    setLoading(true);
    try {
      const response = await apiService.getNotifications();
      setNotifications(response.data || []);
    } catch (error) {
      // Notifications de démonstration si erreur API
      const mockNotifications = [
        {
          _id: '1',
          utilisateurId: 'user1',
          type: 'message' as const,
          message: 'Nouveau message de Ahmed Diallo',
          dateCreation: new Date(),
          lu: false
        },
        {
          _id: '2',
          utilisateurId: 'user1',
          type: 'nouveau_produit' as const,
          message: 'Nouveau produit ajouté: Ciment Portland',
          dateCreation: new Date(Date.now() - 3600000),
          lu: false
        },
        {
          _id: '3',
          utilisateurId: 'user1',
          type: 'commande' as const,
          message: 'Nouvelle commande #1234 reçue',
          dateCreation: new Date(Date.now() - 7200000),
          lu: true
        }
      ];
      setNotifications(mockNotifications);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id: string) => {
    try {
      await apiService.markNotificationAsRead(id);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, lu: true } : n));
      refreshCounts();
    } catch (error) {
      console.error('Erreur:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await apiService.markAllNotificationsAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, lu: true })));
      refreshCounts();
    } catch (error) {
      console.error('Erreur:', error);
    }
  };

  const deleteNotification = async (id: string) => {
    try {
      await apiService.deleteNotification(id);
      setNotifications(prev => prev.filter(n => n._id !== id));
      refreshCounts();
    } catch (error) {
      console.error('Erreur:', error);
    }
  };

  const unreadCount = notifications.filter(n => !n.lu).length;

  const getIcon = (type: string) => {
    switch (type) {
      case 'message': return <MessageCircle className="h-5 w-5 text-blue-500" />;
      case 'nouveau_produit': return <Package className="h-5 w-5 text-green-500" />;
      default: return <Bell className="h-5 w-5 text-gray-500" />;
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose}></div>
      <div className="fixed top-16 right-4 z-50 bg-white w-80 max-h-96 shadow-lg rounded-lg border animate-slide-up overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center space-x-2">
            <h2 className="text-lg font-semibold">Notifications</h2>
            {unreadCount > 0 && (
              <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                {unreadCount}
              </span>
            )}
          </div>
          <div className="flex items-center space-x-2">
            {unreadCount > 0 && (
              <button 
                onClick={markAllAsRead}
                className="p-2 hover:bg-gray-100 rounded-lg text-gray-600"
                title="Tout marquer comme lu"
              >
                <CheckCheck className="h-4 w-4" />
              </button>
            )}
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto flex-1">
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="text-gray-500">Chargement...</div>
            </div>
          ) : notifications.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Bell className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>Aucune notification</p>
            </div>
          ) : (
            <div className="divide-y max-h-80 overflow-y-auto">
              {notifications.map((notification) => (
                <div
                  key={notification._id}
                  className={`p-3 hover:bg-gray-50 ${!notification.lu ? 'bg-blue-50 border-l-4 border-blue-500' : ''}`}
                >
                  <div className="flex items-start space-x-3">
                    {getIcon(notification.type)}
                    <div className="flex-1 cursor-pointer" onClick={() => markAsRead(notification._id)}>
                      <p className={`text-sm ${!notification.lu ? 'font-medium text-gray-900' : 'text-gray-700'}`}>
                        {notification.message}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(notification.dateCreation).toLocaleString('fr-FR', {
                          day: '2-digit',
                          month: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                    <div className="flex items-center space-x-1">
                      {!notification.lu && (
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteNotification(notification._id);
                        }}
                        className="p-1 hover:bg-red-100 rounded text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Supprimer"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};