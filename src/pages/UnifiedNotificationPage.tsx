import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Bell, Check, CheckCheck, Trash2, Filter, Search, X, Settings, Volume2, VolumeX } from 'lucide-react';
import { Notification } from '../types';
import { apiService } from '../services/api';
import { useNotifications } from '../context/NotificationContext';

export const UnifiedNotificationPage: React.FC = () => {
  const navigate = useNavigate();
  const { refreshCounts, showToast } = useNotifications();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedNotifications, setSelectedNotifications] = useState<string[]>([]);
  const [soundEnabled, setSoundEnabled] = useState(localStorage.getItem('notificationSound') !== 'false');
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      const response = await apiService.getNotifications();
      setNotifications(response.data || []);
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id: string) => {
    try {
      await apiService.markNotificationAsRead(id);
      setNotifications(prev => 
        prev.map(notif => 
          notif._id === id ? { ...notif, lu: true } : notif
        )
      );
      refreshCounts();
      showToast('Notification marquée comme lue', 'success');
    } catch (error) {
      console.error('Erreur:', error);
      showToast('Erreur lors du marquage', 'error');
    }
  };

  const markAllAsRead = async () => {
    try {
      await apiService.markAllNotificationsAsRead();
      setNotifications(prev => 
        prev.map(notif => ({ ...notif, lu: true }))
      );
      refreshCounts();
    } catch (error) {
      console.error('Erreur:', error);
    }
  };

  const deleteNotification = async (id: string) => {
    try {
      await apiService.deleteNotification(id);
      setNotifications(prev => prev.filter(notif => notif._id !== id));
      setSelectedNotifications(prev => prev.filter(selectedId => selectedId !== id));
      refreshCounts();
      showToast('Notification supprimée', 'success');
    } catch (error) {
      console.error('Erreur:', error);
      showToast('Erreur lors de la suppression', 'error');
    }
  };

  const handleBulkAction = async (action: 'read' | 'delete') => {
    if (selectedNotifications.length === 0) return;
    
    try {
      if (action === 'read') {
        await Promise.all(selectedNotifications.map(id => apiService.markNotificationAsRead(id)));
        setNotifications(prev => 
          prev.map(notif => 
            selectedNotifications.includes(notif._id) ? { ...notif, lu: true } : notif
          )
        );
        showToast(`${selectedNotifications.length} notifications marquées comme lues`, 'success');
      } else {
        await Promise.all(selectedNotifications.map(id => apiService.deleteNotification(id)));
        setNotifications(prev => prev.filter(notif => !selectedNotifications.includes(notif._id)));
        showToast(`${selectedNotifications.length} notifications supprimées`, 'success');
      }
      setSelectedNotifications([]);
      refreshCounts();
    } catch (error) {
      console.error('Erreur:', error);
      showToast('Erreur lors de l\'action groupée', 'error');
    }
  };

  const toggleNotificationSelection = (id: string) => {
    setSelectedNotifications(prev => 
      prev.includes(id) 
        ? prev.filter(selectedId => selectedId !== id)
        : [...prev, id]
    );
  };

  const toggleSoundSettings = () => {
    const newSoundEnabled = !soundEnabled;
    setSoundEnabled(newSoundEnabled);
    localStorage.setItem('notificationSound', newSoundEnabled.toString());
    showToast(`Sons ${newSoundEnabled ? 'activés' : 'désactivés'}`, 'success');
  };

  const filteredNotifications = notifications.filter(notif => {
    const matchesFilter = filter === 'all' || 
                         (filter === 'unread' && !notif.lu) || 
                         (filter === 'read' && notif.lu);
    const matchesSearch = notif.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (notif.titre && notif.titre.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesFilter && matchesSearch;
  });

  const unreadCount = notifications.filter(n => !n.lu).length;

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'nouveau_produit': return '📦';
      case 'message': return '💬';
      case 'commande': return '🛒';
      case 'stock_bas': return '⚠️';
      case 'prix_modifie': return '💰';
      default: return '🔔';
    }
  };

  const getPriorityColor = (priorite?: string) => {
    switch (priorite) {
      case 'haute': return 'border-l-red-500 bg-red-50/10';
      case 'normale': return 'border-l-blue-500 bg-blue-50/10';
      case 'basse': return 'border-l-gray-500 bg-gray-50/10';
      default: return 'border-l-gray-500 bg-gray-50/10';
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 3600);

    if (diffInHours < 1) {
      return 'À l\'instant';
    } else if (diffInHours < 24) {
      return `Il y a ${Math.floor(diffInHours)}h`;
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      return `Il y a ${diffInDays}j`;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-black text-white">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-black/90 backdrop-blur-lg border-b border-gray-800">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <button 
                onClick={() => navigate(-1)}
                className="p-2 bg-gray-800 rounded-full hover:bg-gray-700 transition-all"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-lg font-semibold flex items-center space-x-2">
                  <Bell className="h-5 w-5" />
                  <span>Notifications</span>
                  {unreadCount > 0 && (
                    <span className="bg-red-500 text-white text-xs rounded-full px-2 py-1">
                      {unreadCount}
                    </span>
                  )}
                </h1>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => setShowSettings(!showSettings)}
                className="p-2 bg-gray-800 hover:bg-gray-700 rounded-xl transition-all"
              >
                <Settings className="h-4 w-4" />
              </button>
              
              {selectedNotifications.length > 0 && (
                <>
                  <button
                    onClick={() => handleBulkAction('read')}
                    className="flex items-center space-x-2 px-3 py-2 bg-green-600 hover:bg-green-700 rounded-xl transition-all text-sm"
                  >
                    <Check className="h-4 w-4" />
                    <span className="hidden sm:inline">Marquer lu ({selectedNotifications.length})</span>
                  </button>
                  <button
                    onClick={() => handleBulkAction('delete')}
                    className="flex items-center space-x-2 px-3 py-2 bg-red-600 hover:bg-red-700 rounded-xl transition-all text-sm"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span className="hidden sm:inline">Supprimer ({selectedNotifications.length})</span>
                  </button>
                </>
              )}
              
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="flex items-center space-x-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 rounded-xl transition-all text-sm"
                >
                  <CheckCheck className="h-4 w-4" />
                  <span className="hidden sm:inline">Tout marquer lu</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Settings Panel */}
        {showSettings && (
          <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-xl p-4 mb-6">
            <h3 className="text-lg font-semibold mb-4">Paramètres des notifications</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-300">Sons de notification</span>
                <button
                  onClick={toggleSoundSettings}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-all ${
                    soundEnabled ? 'bg-green-600 text-white' : 'bg-gray-700 text-gray-300'
                  }`}
                >
                  {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                  <span className="text-sm">{soundEnabled ? 'Activé' : 'Désactivé'}</span>
                </button>
              </div>
            </div>
          </div>
        )}
        
        {/* Filters & Search */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher dans les notifications..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-700 rounded"
              >
                <X className="h-4 w-4 text-gray-400" />
              </button>
            )}
          </div>

          {/* Filter Buttons */}
          <div className="flex bg-gray-800 rounded-xl p-1">
            {[
              { key: 'all', label: 'Toutes', count: notifications.length },
              { key: 'unread', label: 'Non lues', count: unreadCount },
              { key: 'read', label: 'Lues', count: notifications.length - unreadCount }
            ].map(({ key, label, count }) => (
              <button
                key={key}
                onClick={() => setFilter(key as any)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  filter === key
                    ? 'bg-blue-500 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-gray-700'
                }`}
              >
                {label} ({count})
              </button>
            ))}
          </div>
        </div>

        {/* Notifications List */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="text-center py-20">
            <Bell className="h-16 w-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-400 mb-2">
              {searchTerm ? 'Aucune notification trouvée' : 'Aucune notification'}
            </h3>
            <p className="text-gray-500">
              {searchTerm ? 'Essayez avec d\'autres mots-clés' : 'Vous êtes à jour !'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredNotifications.map((notification) => (
              <div
                key={notification._id}
                className={`p-4 rounded-xl border-l-4 transition-all hover:bg-gray-800/30 cursor-pointer ${
                  getPriorityColor(notification.priorite)
                } ${!notification.lu ? 'bg-gray-800/50' : 'bg-gray-900/30'} ${
                  selectedNotifications.includes(notification._id) ? 'ring-2 ring-blue-500' : ''
                }`}
                onClick={() => toggleNotificationSelection(notification._id)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3 flex-1">
                    <div className="text-2xl">
                      {getNotificationIcon(notification.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      {notification.titre && (
                        <h3 className={`font-semibold mb-1 ${!notification.lu ? 'text-white' : 'text-gray-300'}`}>
                          {notification.titre}
                        </h3>
                      )}
                      <p className={`text-sm ${!notification.lu ? 'text-gray-200' : 'text-gray-400'}`}>
                        {notification.message}
                      </p>
                      <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                        <span>{formatTime(notification.dateCreation.toString())}</span>
                        {notification.priorite && (
                          <span className={`px-2 py-1 rounded-full ${
                            notification.priorite === 'haute' ? 'bg-red-500/20 text-red-400' :
                            notification.priorite === 'normale' ? 'bg-blue-500/20 text-blue-400' :
                            'bg-gray-500/20 text-gray-400'
                          }`}>
                            {notification.priorite}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 ml-4">
                    <input
                      type="checkbox"
                      checked={selectedNotifications.includes(notification._id)}
                      onChange={(e) => {
                        e.stopPropagation();
                        toggleNotificationSelection(notification._id);
                      }}
                      className="w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-500"
                    />
                    {!notification.lu && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          markAsRead(notification._id);
                        }}
                        className="p-2 hover:bg-gray-700 rounded-lg transition-all"
                        title="Marquer comme lu"
                      >
                        <Check className="h-4 w-4 text-green-400" />
                      </button>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteNotification(notification._id);
                      }}
                      className="p-2 hover:bg-gray-700 rounded-lg transition-all"
                      title="Supprimer"
                    >
                      <Trash2 className="h-4 w-4 text-red-400" />
                    </button>
                  </div>
                </div>

                {(notification.lien || notification.type === 'message') && (
                  <div className="mt-3 pt-3 border-t border-gray-700">
                    <button
                      onClick={() => {
                        if (notification.type === 'message') {
                          navigate('/messaging');
                        } else if (notification.lien) {
                          navigate(notification.lien);
                        }
                      }}
                      className="text-blue-400 hover:text-blue-300 text-sm font-medium"
                    >
                      {notification.type === 'message' ? 'Voir le message →' : 'Voir plus →'}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};