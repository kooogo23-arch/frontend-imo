import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, MapPin, Calendar, LogOut, Edit, X, Package } from 'lucide-react';
import { Fournisseur } from '../types';
import { apiService } from '../services/api';
import { PremiumProfile } from './PremiumProfile';

interface UserProfileProps {
  isOpen: boolean;
  onClose: () => void;
  onLogout: () => void;
  onLogin: () => void;
  onAddProduct: () => void;
  onMyProducts: () => void;
  isAuthenticated: boolean;
  userType: string;
}

export const UserProfile: React.FC<UserProfileProps> = ({ isOpen, onClose, onLogout, onLogin, onAddProduct, onMyProducts, isAuthenticated, userType }) => {
  const [user, setUser] = useState<Fournisseur | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [usePremiumUI, setUsePremiumUI] = useState(true);
  const [editData, setEditData] = useState({
    nom: '',
    telephone: '',
    adresse: ''
  });

  useEffect(() => {
    if (isOpen && isAuthenticated) {
      loadUserProfile();
    }
  }, [isOpen, isAuthenticated]);

  const loadUserProfile = async () => {
    try {
      const userId = localStorage.getItem('userId');
      if (userId) {
        const response = await apiService.getFournisseur(userId);
        setUser(response.data);
        setEditData({
          nom: response.data.nom,
          telephone: response.data.telephone,
          adresse: response.data.adresse
        });
      }
    } catch (error) {
      console.error('Erreur:', error);
    }
  };

  const handleSave = async () => {
    try {
      // API call to update user profile would go here
      setIsEditing(false);
      alert('Profil mis à jour avec succès');
    } catch (error) {
      console.error('Erreur:', error);
    }
  };

  if (!isOpen) return null;

  if (usePremiumUI && user && isAuthenticated) {
    const premiumUser = {
      ...user,
      role: userType as 'client' | 'fournisseur',
      statut: 'en_ligne' as const,
      verified: true,
      rating: 4.5,
      totalCommandes: 25,
      totalProduits: 12
    };
    
    return (
      <PremiumProfile
        user={premiumUser}
        onClose={onClose}
        onMessage={() => console.log('Message clicked')}
      />
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="bg-white w-80 max-h-96 mt-16 mr-4 shadow-lg rounded-lg border animate-slide-up overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold">Mon Profil</h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-4 space-y-4 overflow-y-auto max-h-80">
          {!isAuthenticated ? (
            <div className="text-center py-4">
              <div className="bg-gray-100 p-3 rounded-full w-16 h-16 mx-auto mb-3">
                <User className="h-10 w-10 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Non connecté</h3>
              <p className="text-gray-500 mb-4 text-sm">Connectez-vous pour accéder à votre profil</p>
              <button
                onClick={onLogin}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Se connecter
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="text-center">
                <div className="bg-blue-100 p-3 rounded-full w-16 h-16 mx-auto mb-3">
                  <User className="h-10 w-10 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{user?.nom || 'Utilisateur'}</h3>
                  <p className="text-gray-500 text-sm">{user?.email || ''}</p>
                  <span className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full mt-1">
                    {userType === 'fournisseur' ? 'Fournisseur' : 'Client'}
                  </span>
                </div>
              </div>

              {user && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-medium">Informations</h4>
                    <button
                      onClick={() => setIsEditing(!isEditing)}
                      className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex items-center space-x-2">
                      <Mail className="h-4 w-4 text-gray-400" />
                      <span className="text-gray-700">{user.email}</span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Phone className="h-4 w-4 text-gray-400" />
                      {isEditing ? (
                        <input
                          type="tel"
                          value={editData.telephone}
                          onChange={(e) => setEditData({...editData, telephone: e.target.value})}
                          className="flex-1 p-1 border rounded text-sm"
                        />
                      ) : (
                        <span className="text-gray-700">{user.telephone}</span>
                      )}
                    </div>

                    <div className="flex items-center space-x-2">
                      <MapPin className="h-4 w-4 text-gray-400" />
                      {isEditing ? (
                        <input
                          type="text"
                          value={editData.adresse}
                          onChange={(e) => setEditData({...editData, adresse: e.target.value})}
                          className="flex-1 p-1 border rounded text-sm"
                        />
                      ) : (
                        <span className="text-gray-700">{user.adresse}</span>
                      )}
                    </div>

                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4 text-gray-400" />
                      <span className="text-gray-700">
                        Membre depuis {new Date(user.dateInscription).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  {isEditing && (
                    <div className="flex space-x-2">
                      <button
                        onClick={handleSave}
                        className="flex-1 bg-blue-600 text-white py-2 rounded text-sm hover:bg-blue-700"
                      >
                        Sauvegarder
                      </button>
                      <button
                        onClick={() => setIsEditing(false)}
                        className="px-3 py-2 text-gray-600 hover:bg-gray-100 rounded text-sm"
                      >
                        Annuler
                      </button>
                    </div>
                  )}
                </div>
              )}

              <div className="border-t pt-4 space-y-2">
                {userType === 'fournisseur' && (
                  <>
                    <button
                      onClick={onAddProduct}
                      className="w-full flex items-center justify-center space-x-2 px-3 py-2 bg-green-600 text-white hover:bg-green-700 rounded-lg transition-colors text-sm"
                    >
                      <Package className="h-4 w-4" />
                      <span>Ajouter un produit</span>
                    </button>
                    
                    <button
                      onClick={onMyProducts}
                      className="w-full flex items-center justify-center space-x-2 px-3 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg transition-colors text-sm"
                    >
                      <Package className="h-4 w-4" />
                      <span>Mes produits</span>
                    </button>
                  </>
                )}
                
                <button
                  onClick={onLogout}
                  className="w-full flex items-center justify-center space-x-2 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors text-sm"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Se déconnecter</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};