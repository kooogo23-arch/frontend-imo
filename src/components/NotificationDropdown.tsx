import React, { useState } from 'react';
import { Bell, X, Check, AlertCircle, Package, MessageSquare, Star } from 'lucide-react';

interface Notification {
  id: string;
  type: 'order' | 'message' | 'review' | 'system';
  title: string;
  message: string;
  time: string;
  read: boolean;
  icon?: React.ReactNode;
}

interface NotificationDropdownProps {
  notifications: Notification[];
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
  onClearAll: () => void;
  isDarkMode?: boolean;
}

const mockNotifications: Notification[] = [
  {
    id: '1',
    type: 'order',
    title: 'Commande expédiée',
    message: 'Votre commande de ciment Portland a été expédiée',
    time: 'Il y a 2h',
    read: false,
    icon: <Package className="w-4 h-4 text-blue-500" />
  },
  {
    id: '2',
    type: 'message',
    title: 'Nouveau message',
    message: 'Fournisseur BatiPro vous a envoyé un message',
    time: 'Il y a 4h',
    read: false,
    icon: <MessageSquare className="w-4 h-4 text-green-500" />
  },
  {
    id: '3',
    type: 'review',
    title: 'Nouvelle évaluation',
    message: 'Votre produit a reçu une évaluation 5 étoiles',
    time: 'Il y a 1j',
    read: true,
    icon: <Star className="w-4 h-4 text-yellow-500" />
  },
  {
    id: '4',
    type: 'system',
    title: 'Mise à jour système',
    message: 'Nouvelles fonctionnalités disponibles',
    time: 'Il y a 2j',
    read: true,
    icon: <AlertCircle className="w-4 h-4 text-orange-500" />
  }
];

export const NotificationDropdown: React.FC<NotificationDropdownProps> = ({
  notifications = mockNotifications,
  onMarkAsRead,
  onMarkAllAsRead,
  onClearAll,
  isDarkMode = false
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const unreadCount = notifications.filter(n => !n.read).length;

  const handleMarkAsRead = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onMarkAsRead?.(id);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`relative p-2 hover:${isDarkMode ? 'bg-gray-700' : 'bg-gray-100'} rounded-lg transition-colors group`}
      >
        <Bell className="w-6 h-6" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center notification-badge">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
        <span className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
          Notifications
        </span>
      </button>

      {isOpen && (
        <>
          {/* Overlay */}
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setIsOpen(false)}
          />
          
          {/* Dropdown */}
          <div className={`absolute top-full right-0 mt-2 w-80 ${
            isDarkMode ? 'bg-gray-800 border-gray-600' : 'bg-white border-gray-200'
          } border rounded-lg shadow-xl z-50 animate-slideDown`}>
            {/* Header */}
            <div className={`px-4 py-3 border-b ${isDarkMode ? 'border-gray-600' : 'border-gray-200'} flex items-center justify-between`}>
              <h3 className="font-semibold text-lg">Notifications</h3>
              <div className="flex items-center space-x-2">
                {unreadCount > 0 && (
                  <button
                    onClick={onMarkAllAsRead}
                    className="text-xs text-orange-500 hover:text-orange-600 transition-colors"
                  >
                    Tout marquer lu
                  </button>
                )}
                <button
                  onClick={() => setIsOpen(false)}
                  className={`p-1 hover:${isDarkMode ? 'bg-gray-700' : 'bg-gray-100'} rounded transition-colors`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Notifications List */}
            <div className="max-h-96 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="px-4 py-8 text-center text-gray-500">
                  <Bell className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>Aucune notification</p>
                </div>
              ) : (
                notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`px-4 py-3 border-b ${isDarkMode ? 'border-gray-700' : 'border-gray-100'} hover:${
                      isDarkMode ? 'bg-gray-700' : 'bg-gray-50'
                    } transition-colors cursor-pointer ${
                      !notification.read ? (isDarkMode ? 'bg-gray-750' : 'bg-blue-50') : ''
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0 mt-1">
                        {notification.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className={`text-sm font-medium ${!notification.read ? 'text-gray-900' : 'text-gray-600'} ${isDarkMode && !notification.read ? 'text-white' : ''}`}>
                            {notification.title}
                          </p>
                          {!notification.read && (
                            <button
                              onClick={(e) => handleMarkAsRead(notification.id, e)}
                              className="ml-2 p-1 hover:bg-gray-200 rounded-full transition-colors"
                              title="Marquer comme lu"
                            >
                              <Check className="w-3 h-3 text-gray-400 hover:text-green-500" />
                            </button>
                          )}
                        </div>
                        <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'} mt-1`}>
                          {notification.message}
                        </p>
                        <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} mt-1`}>
                          {notification.time}
                        </p>
                      </div>
                      {!notification.read && (
                        <div className="w-2 h-2 bg-orange-500 rounded-full flex-shrink-0 mt-2"></div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {notifications.length > 0 && (
              <div className={`px-4 py-3 border-t ${isDarkMode ? 'border-gray-600' : 'border-gray-200'} flex justify-between`}>
                <button
                  onClick={onClearAll}
                  className="text-sm text-red-500 hover:text-red-600 transition-colors"
                >
                  Effacer tout
                </button>
                <button className="text-sm text-orange-500 hover:text-orange-600 transition-colors">
                  Voir tout
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};