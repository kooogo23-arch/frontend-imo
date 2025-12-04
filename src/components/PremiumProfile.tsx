import React, { useState } from 'react';
import { X, MessageCircle, Phone, Video, UserPlus, Mail, MapPin, Building, Star, TrendingUp, Download, Eye, Edit, Settings, Shield, Award, Calendar, Activity } from 'lucide-react';

interface PremiumProfileProps {
  user: {
    _id: string;
    nom: string;
    email: string;
    telephone?: string;
    adresse?: string;
    ville?: string;
    photoProfile?: string;
    role: 'client' | 'fournisseur';
    entreprise?: string;
    poste?: string;
    secteur?: string;
    dateInscription: Date;
    statut?: 'en_ligne' | 'hors_ligne' | 'absent';
    verified?: boolean;
    rating?: number;
    totalCommandes?: number;
    totalProduits?: number;
  };
  onClose: () => void;
  onMessage?: () => void;
}

export const PremiumProfile: React.FC<PremiumProfileProps> = ({ user, onClose, onMessage }) => {
  const [activeTab, setActiveTab] = useState('info');
  const [isFollowing, setIsFollowing] = useState(false);

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'en_ligne': return 'bg-green-400';
      case 'absent': return 'bg-yellow-400';
      default: return 'bg-gray-400';
    }
  };

  const getStatusText = (status?: string) => {
    switch (status) {
      case 'en_ligne': return 'En ligne';
      case 'absent': return 'Absent';
      default: return 'Hors ligne';
    }
  };

  const recentActivity = [
    { type: 'order', text: 'Nouvelle commande #1234', time: '2h', icon: TrendingUp },
    { type: 'message', text: 'Message envoyé', time: '5h', icon: MessageCircle },
    { type: 'product', text: 'Produit ajouté', time: '1j', icon: Award }
  ];

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-2 sm:p-4">
      <div className="bg-gradient-to-br from-gray-900/95 to-black/95 backdrop-blur-xl border border-gray-800/50 rounded-2xl sm:rounded-3xl shadow-2xl w-full max-w-6xl max-h-[95vh] sm:max-h-[90vh] overflow-hidden">
        
        {/* Header */}
        <div className="relative p-4 sm:p-6 border-b border-gray-800/50">
          <button onClick={onClose} className="absolute top-4 right-4 p-2 hover:bg-gray-800/50 rounded-xl transition-all z-10">
            <X className="h-6 w-6 text-gray-400" />
          </button>
          
          <div className="flex flex-col md:flex-row items-center md:items-start space-y-4 md:space-y-0 md:space-x-6">
            {/* Profile Photo */}
            <div className="relative">
              <div className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 p-1">
                <div className="w-full h-full rounded-full bg-gray-800 flex items-center justify-center overflow-hidden">
                  {user.photoProfile ? (
                    <img src={user.photoProfile} alt={user.nom} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-2xl md:text-4xl font-bold text-white">{user.nom.charAt(0)}</span>
                  )}
                </div>
              </div>
              <div className={`absolute -bottom-1 -right-1 w-6 h-6 ${getStatusColor(user.statut)} rounded-full border-2 border-gray-900`}></div>
            </div>

            {/* User Info */}
            <div className="flex-1 text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start space-x-2 mb-2">
                <h1 className="text-2xl md:text-3xl font-bold text-white">{user.nom}</h1>
                {user.verified && <Shield className="h-6 w-6 text-blue-400" />}
              </div>
              
              <div className="flex items-center justify-center md:justify-start space-x-4 text-gray-400 mb-4">
                <span className="capitalize">{user.role}</span>
                <span>•</span>
                <span>{getStatusText(user.statut)}</span>
                {user.ville && (
                  <>
                    <span>•</span>
                    <span className="flex items-center space-x-1">
                      <MapPin className="h-4 w-4" />
                      <span>{user.ville}</span>
                    </span>
                  </>
                )}
              </div>

              {/* Quick Actions */}
              <div className="flex flex-wrap justify-center md:justify-start gap-3">
                <button 
                  onClick={onMessage}
                  className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Message</span>
                </button>
                <button className="flex items-center space-x-2 px-4 py-2 bg-gray-800/50 text-gray-300 rounded-xl hover:bg-gray-700/50 transition-all border border-gray-700/50">
                  <Phone className="h-4 w-4" />
                  <span>Appeler</span>
                </button>
                <button className="flex items-center space-x-2 px-4 py-2 bg-gray-800/50 text-gray-300 rounded-xl hover:bg-gray-700/50 transition-all border border-gray-700/50">
                  <Video className="h-4 w-4" />
                  <span>Vidéo</span>
                </button>
                <button 
                  onClick={() => setIsFollowing(!isFollowing)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-xl transition-all border ${
                    isFollowing 
                      ? 'bg-green-600 text-white border-green-600' 
                      : 'bg-gray-800/50 text-gray-300 border-gray-700/50 hover:bg-gray-700/50'
                  }`}
                >
                  <UserPlus className="h-4 w-4" />
                  <span>{isFollowing ? 'Suivi' : 'Suivre'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row h-full overflow-hidden">
          {/* Left Panel - Info */}
          <div className="lg:w-1/3 p-4 sm:p-6 lg:border-r border-gray-800/50 space-y-4 sm:space-y-6 max-h-[50vh] lg:max-h-none overflow-y-auto">
            <div className="bg-gray-800/30 backdrop-blur-sm rounded-2xl p-4 border border-gray-700/30">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center space-x-2">
                <Mail className="h-5 w-5 text-blue-400" />
                <span>Contact</span>
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-center space-x-3">
                  <Mail className="h-4 w-4 text-gray-400" />
                  <span className="text-gray-300">{user.email}</span>
                </div>
                {user.telephone && (
                  <div className="flex items-center space-x-3">
                    <Phone className="h-4 w-4 text-gray-400" />
                    <span className="text-gray-300">{user.telephone}</span>
                  </div>
                )}
                {user.adresse && (
                  <div className="flex items-center space-x-3">
                    <MapPin className="h-4 w-4 text-gray-400" />
                    <span className="text-gray-300">{user.adresse}</span>
                  </div>
                )}
              </div>
            </div>

            {user.entreprise && (
              <div className="bg-gray-800/30 backdrop-blur-sm rounded-2xl p-4 border border-gray-700/30">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center space-x-2">
                  <Building className="h-5 w-5 text-purple-400" />
                  <span>Entreprise</span>
                </h3>
                <div className="space-y-3 text-sm">
                  <div>
                    <span className="text-gray-400">Entreprise:</span>
                    <span className="ml-2 text-white">{user.entreprise}</span>
                  </div>
                  {user.poste && (
                    <div>
                      <span className="text-gray-400">Poste:</span>
                      <span className="ml-2 text-white">{user.poste}</span>
                    </div>
                  )}
                  {user.secteur && (
                    <div>
                      <span className="text-gray-400">Secteur:</span>
                      <span className="ml-2 text-white">{user.secteur}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="bg-gray-800/30 backdrop-blur-sm rounded-2xl p-4 border border-gray-700/30">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center space-x-2">
                <Calendar className="h-5 w-5 text-green-400" />
                <span>Membre depuis</span>
              </h3>
              <p className="text-gray-300">{new Date(user.dateInscription).toLocaleDateString('fr-FR', { 
                year: 'numeric', 
                month: 'long' 
              })}</p>
            </div>
          </div>

          {/* Right Panel - Stats & Activity */}
          <div className="flex-1 p-4 sm:p-6 overflow-y-auto">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mb-4 sm:mb-6">
              <div className="bg-gradient-to-br from-blue-500/20 to-blue-600/20 backdrop-blur-sm rounded-2xl p-4 border border-blue-500/30">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-blue-300 text-sm">Commandes</p>
                    <p className="text-2xl font-bold text-white">{user.totalCommandes || 0}</p>
                  </div>
                  <TrendingUp className="h-8 w-8 text-blue-400" />
                </div>
              </div>
              
              <div className="bg-gradient-to-br from-purple-500/20 to-purple-600/20 backdrop-blur-sm rounded-2xl p-4 border border-purple-500/30">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-purple-300 text-sm">Produits</p>
                    <p className="text-2xl font-bold text-white">{user.totalProduits || 0}</p>
                  </div>
                  <Award className="h-8 w-8 text-purple-400" />
                </div>
              </div>
              
              <div className="bg-gradient-to-br from-yellow-500/20 to-yellow-600/20 backdrop-blur-sm rounded-2xl p-4 border border-yellow-500/30">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-yellow-300 text-sm">Note</p>
                    <div className="flex items-center space-x-1">
                      <p className="text-2xl font-bold text-white">{user.rating || 0}</p>
                      <Star className="h-5 w-5 text-yellow-400 fill-current" />
                    </div>
                  </div>
                  <Star className="h-8 w-8 text-yellow-400" />
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-gray-800/30 backdrop-blur-sm rounded-2xl p-6 border border-gray-700/30">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center space-x-2">
                <Activity className="h-5 w-5 text-green-400" />
                <span>Activité récente</span>
              </h3>
              <div className="space-y-4">
                {recentActivity.map((activity, index) => (
                  <div key={index} className="flex items-center space-x-4 p-3 bg-gray-700/30 rounded-xl">
                    <div className="w-10 h-10 bg-gray-600 rounded-full flex items-center justify-center">
                      <activity.icon className="h-5 w-5 text-gray-300" />
                    </div>
                    <div className="flex-1">
                      <p className="text-white text-sm">{activity.text}</p>
                      <p className="text-gray-400 text-xs">Il y a {activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="mt-6 flex flex-wrap gap-3">
              <button className="flex items-center space-x-2 px-4 py-2 bg-gray-800/50 text-gray-300 rounded-xl hover:bg-gray-700/50 transition-all border border-gray-700/50">
                <Edit className="h-4 w-4" />
                <span>Modifier</span>
              </button>
              <button className="flex items-center space-x-2 px-4 py-2 bg-gray-800/50 text-gray-300 rounded-xl hover:bg-gray-700/50 transition-all border border-gray-700/50">
                <Download className="h-4 w-4" />
                <span>Exporter</span>
              </button>
              <button className="flex items-center space-x-2 px-4 py-2 bg-gray-800/50 text-gray-300 rounded-xl hover:bg-gray-700/50 transition-all border border-gray-700/50">
                <Settings className="h-4 w-4" />
                <span>Paramètres</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};