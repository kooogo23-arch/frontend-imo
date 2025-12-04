import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Settings, Edit, Camera, MapPin, Calendar, Briefcase, Mail, Phone, Globe, Users, Award, TrendingUp, MessageCircle, UserPlus, Share2, MoreHorizontal, Star, Eye, Building, Shield, Link, ExternalLink, Plus, LogOut } from 'lucide-react';
import { AuthService } from '../services/auth';
import { apiService } from '../services/api';

export const UnifiedProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('about');
  const [isOwnProfile, setIsOwnProfile] = useState(true);
  
  const userId = searchParams.get('userId');
  const userType = searchParams.get('userType');
  const currentUserId = AuthService.getUserId();

  const [uploading, setUploading] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [editData, setEditData] = useState<any>({});

  const handleImageUpload = (type: 'profile' | 'cover') => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      setUploading(true);
      try {
        // Créer une URL temporaire pour l'aperçu
        const imageUrl = URL.createObjectURL(file);
        
        // Mettre à jour l'état local immédiatement
        setUser((prev: any) => ({
          ...prev,
          [type === 'profile' ? 'photoProfile' : 'photoCouverture']: imageUrl
        }));

        // Ici vous pouvez ajouter l'upload vers votre API
        // const formData = new FormData();
        // formData.append('image', file);
        // await apiService.uploadImage(formData);
        
      } catch (error) {
        console.error('Erreur upload:', error);
      } finally {
        setUploading(false);
      }
    };
    input.click();
  };

  const startEditing = (field: string, currentValue: any) => {
    setEditing(field);
    setEditData({ [field]: currentValue });
  };

  const saveEdit = (field: string) => {
    setUser((prev: any) => ({
      ...prev,
      [field]: editData[field]
    }));
    setEditing(null);
    setEditData({});
    // Ici vous pouvez ajouter l'appel API pour sauvegarder
    // await apiService.updateProfile({ [field]: editData[field] });
  };

  const cancelEdit = () => {
    setEditing(null);
    setEditData({});
  };

  useEffect(() => {
    const loadUserData = async () => {
      try {
        let userData;
        
        if (userId && userType) {
          // Charger le profil d'un autre utilisateur
          setIsOwnProfile(userId === currentUserId);
          
          if (userType === 'fournisseur') {
            const response = await apiService.getFournisseur(userId);
            userData = { ...response.data, roles: ['fournisseur'] };
          } else {
            const response = await apiService.getClient(userId);
            userData = { ...response.data, roles: ['client'] };
          }
        } else {
          // Charger son propre profil
          const token = AuthService.getToken();
          
          if (!token) {
            navigate('/login');
            return;
          }

          const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:5000/api'}/profile`, {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });
          
          if (!response.ok) {
            throw new Error('Erreur de récupération du profil');
          }
          
          const data = await response.json();
          userData = data.user;
          setIsOwnProfile(true);
        }
        
        // Enrichir avec des données par défaut pour l'interface
        const enrichedUser = {
          ...userData,
          photoProfile: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
          photoCouverture: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&h=400&fit=crop',
          entreprise: userData.roles.includes('fournisseur') ? 'Matériaux Pro SARL' : 'Entreprise Client',
          poste: userData.roles.includes('fournisseur') ? 'Directeur Commercial' : 'Acheteur',
          secteur: 'Construction & BTP',
          bio: userData.roles.includes('fournisseur') 
            ? 'Expert en matériaux de construction avec plus de 15 ans d\'expérience.' 
            : 'Client professionnel spécialisé dans l\'achat de matériaux de construction.',
          localisation: userData.adresse || 'Conakry, Guinée',
          siteWeb: 'www.materiauxpro.gn',
          followers: Math.floor(Math.random() * 2000) + 500,
          following: Math.floor(Math.random() * 1000) + 200,
          connections: Math.floor(Math.random() * 800) + 100,
          verified: true,
          experience: [
            {
              poste: userData.roles.includes('fournisseur') ? 'Directeur Commercial' : 'Responsable Achats',
              entreprise: userData.roles.includes('fournisseur') ? 'Matériaux Pro SARL' : 'Entreprise Client',
              periode: '2020 - Présent',
              description: userData.roles.includes('fournisseur') 
                ? 'Direction des ventes et développement commercial'
                : 'Gestion des achats et relations fournisseurs'
            }
          ],
          competences: userData.roles.includes('fournisseur') 
            ? ['Vente B2B', 'Négociation', 'Gestion d\'équipe', 'BTP', 'Logistique']
            : ['Achat', 'Négociation', 'Gestion de projet', 'BTP', 'Qualité'],
          certifications: [
            { nom: 'Certification Qualité ISO 9001', organisme: 'Bureau Veritas', annee: '2023' }
          ]
        };
        
        setUser(enrichedUser);
      } catch (error) {
        console.error('Erreur chargement profil:', error);
        if (isOwnProfile) {
          AuthService.logout();
        }
      } finally {
        setLoading(false);
      }
    };

    loadUserData();
  }, [navigate, userId, userType, currentUserId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const tabs = [
    { id: 'about', label: 'À propos', icon: Users },
    { id: 'experience', label: 'Expérience', icon: Briefcase },
    { id: 'activity', label: 'Activité', icon: TrendingUp },
    { id: 'contact', label: 'Contact', icon: Mail }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-black text-white">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-black/90 backdrop-blur-xl border-b border-gray-800/50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <button 
              onClick={() => navigate(-1)}
              className="p-2 bg-gray-800/50 backdrop-blur-sm rounded-xl hover:bg-gray-700/50 transition-all"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <h1 className="text-lg font-semibold">{user.nom}</h1>
            <div className="flex items-center space-x-2">
              <button className="p-2 bg-gray-800/50 backdrop-blur-sm rounded-xl hover:bg-gray-700/50 transition-all">
                <Share2 className="h-5 w-5" />
              </button>
              {isOwnProfile && (
                <button 
                  onClick={() => AuthService.logout()}
                  className="p-2 bg-red-600/20 backdrop-blur-sm rounded-xl hover:bg-red-600/30 transition-all border border-red-500/30"
                >
                  <LogOut className="h-5 w-5 text-red-400" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto">
        {/* Photo de couverture et profil */}
        <div className="relative">
          {/* Photo de couverture */}
          <div className="h-64 md:h-80 bg-gradient-to-r from-blue-600 via-purple-600 to-blue-800 relative overflow-hidden">
            <img 
              src={user.photoCouverture} 
              alt="Couverture" 
              className="w-full h-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
            {uploading && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              </div>
            )}
            <button 
              onClick={() => handleImageUpload('cover')}
              disabled={uploading}
              className="absolute top-4 right-4 p-3 bg-black/50 backdrop-blur-sm rounded-xl hover:bg-black/70 transition-all disabled:opacity-50"
            >
              <Camera className="h-5 w-5" />
            </button>
          </div>

          {/* Section profil */}
          <div className="relative px-4 md:px-8">
            <div className="flex flex-col md:flex-row md:items-end md:space-x-6 -mt-16 md:-mt-20">
              {/* Photo de profil */}
              <div className="relative mb-4 md:mb-0">
                <div className="w-32 h-32 md:w-40 md:h-40 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 p-1">
                  <div className="w-full h-full rounded-full bg-gray-900 overflow-hidden">
                    <img 
                      src={user.photoProfile} 
                      alt={user.nom} 
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <button 
                  onClick={() => handleImageUpload('profile')}
                  disabled={uploading}
                  className="absolute bottom-2 right-2 p-2 bg-blue-600 rounded-full hover:bg-blue-700 transition-all disabled:opacity-50"
                >
                  <Camera className="h-4 w-4" />
                </button>
                {user.verified && (
                  <div className="absolute -top-1 -right-1 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                    <Shield className="h-4 w-4 text-white" />
                  </div>
                )}
              </div>

              {/* Informations principales */}
              <div className="flex-1 pb-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                  <div className="mb-4 md:mb-0">
                    <div className="flex items-center space-x-3 mb-2">
                      {editing === 'nom' ? (
                        <div className="flex items-center space-x-2">
                          <input
                            type="text"
                            value={editData.nom || ''}
                            onChange={(e) => setEditData({...editData, nom: e.target.value})}
                            className="text-3xl md:text-4xl font-bold bg-gray-800 border border-gray-600 rounded-lg px-3 py-1 text-white focus:outline-none focus:border-blue-500"
                            autoFocus
                          />
                          <button onClick={() => saveEdit('nom')} className="p-2 bg-green-600 rounded-lg hover:bg-green-700">
                            <span className="text-sm">✓</span>
                          </button>
                          <button onClick={cancelEdit} className="p-2 bg-red-600 rounded-lg hover:bg-red-700">
                            <span className="text-sm">✕</span>
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-2">
                          <h1 className="text-3xl md:text-4xl font-bold">{user.nom}</h1>
                          <button 
                            onClick={() => startEditing('nom', user.nom)}
                            className="p-1 hover:bg-gray-800/50 rounded-lg transition-all"
                          >
                            <Edit className="h-4 w-4 text-gray-400" />
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center space-x-2 mb-2">
                      {editing === 'poste' ? (
                        <div className="flex items-center space-x-2">
                          <input
                            type="text"
                            value={editData.poste || ''}
                            onChange={(e) => setEditData({...editData, poste: e.target.value})}
                            className="text-xl bg-gray-800 border border-gray-600 rounded-lg px-3 py-1 text-gray-300 focus:outline-none focus:border-blue-500"
                            placeholder="Poste"
                            autoFocus
                          />
                          <span className="text-xl text-gray-300">chez</span>
                          <input
                            type="text"
                            value={editData.entreprise || ''}
                            onChange={(e) => setEditData({...editData, entreprise: e.target.value})}
                            className="text-xl bg-gray-800 border border-gray-600 rounded-lg px-3 py-1 text-gray-300 focus:outline-none focus:border-blue-500"
                            placeholder="Entreprise"
                          />
                          <button onClick={() => {
                            setUser((prev: any) => ({...prev, poste: editData.poste, entreprise: editData.entreprise}));
                            setEditing(null);
                          }} className="p-1 bg-green-600 rounded hover:bg-green-700">
                            <span className="text-sm">✓</span>
                          </button>
                          <button onClick={cancelEdit} className="p-1 bg-red-600 rounded hover:bg-red-700">
                            <span className="text-sm">✕</span>
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-2">
                          <p className="text-xl text-gray-300">{user.poste} chez {user.entreprise}</p>
                          <button 
                            onClick={() => {
                              setEditing('poste');
                              setEditData({poste: user.poste, entreprise: user.entreprise});
                            }}
                            className="p-1 hover:bg-gray-800/50 rounded-lg transition-all"
                          >
                            <Edit className="h-3 w-3 text-gray-400" />
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center space-x-4 text-gray-400 text-sm">
                      <div className="flex items-center space-x-1">
                        <MapPin className="h-4 w-4" />
                        <span>{user.localisation}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Users className="h-4 w-4" />
                        <span>{user.connections}+ relations</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap gap-3">
                    <button 
                      onClick={() => navigate('/messaging')}
                      className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all font-semibold"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>Message</span>
                    </button>

                    <button className="p-3 bg-gray-800/50 backdrop-blur-sm rounded-xl hover:bg-gray-700/50 transition-all border border-gray-700">
                      <MoreHorizontal className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Statistiques */}
        <div className="px-4 md:px-8 py-6">
          <div className="grid grid-cols-3 gap-6 p-6 bg-gray-900/50 backdrop-blur-sm rounded-2xl border border-gray-800/50">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-400">{user.followers}</div>
              <div className="text-sm text-gray-400">Abonnés</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-400">{user.following}</div>
              <div className="text-sm text-gray-400">Abonnements</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-400">{user.connections}+</div>
              <div className="text-sm text-gray-400">Relations</div>
            </div>
          </div>
        </div>

        {/* Navigation tabs */}
        <div className="px-4 md:px-8">
          <div className="flex space-x-1 bg-gray-900/30 backdrop-blur-sm rounded-2xl p-2 border border-gray-800/50">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 px-6 py-3 rounded-xl transition-all font-medium ${
                    activeTab === tab.id
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Contenu des tabs */}
        <div className="px-4 md:px-8 py-6 mb-8">
          {activeTab === 'about' && (
            <div className="space-y-6">
              {/* À propos */}
              <div className="p-6 bg-gray-900/50 backdrop-blur-sm rounded-2xl border border-gray-800/50">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold">À propos</h2>
                  {editing !== 'bio' && (
                    <button 
                      onClick={() => startEditing('bio', user.bio)}
                      className="p-2 hover:bg-gray-800/50 rounded-lg transition-all"
                    >
                      <Edit className="h-4 w-4 text-gray-400" />
                    </button>
                  )}
                </div>
                {editing === 'bio' ? (
                  <div className="space-y-3">
                    <textarea
                      value={editData.bio || ''}
                      onChange={(e) => setEditData({...editData, bio: e.target.value})}
                      className="w-full h-32 p-3 bg-gray-800 border border-gray-600 rounded-lg text-gray-300 focus:outline-none focus:border-blue-500 resize-none"
                      placeholder="Décrivez votre expérience et expertise..."
                      autoFocus
                    />
                    <div className="flex justify-end space-x-2">
                      <button onClick={() => saveEdit('bio')} className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
                        Sauvegarder
                      </button>
                      <button onClick={cancelEdit} className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700">
                        Annuler
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-300 leading-relaxed">{user.bio}</p>
                )}
              </div>

              {/* Compétences */}
              <div className="p-6 bg-gray-900/50 backdrop-blur-sm rounded-2xl border border-gray-800/50">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold">Compétences</h2>
                  <button 
                    onClick={() => startEditing('competences', '')}
                    className="p-2 hover:bg-gray-800/50 rounded-lg transition-all"
                  >
                    <Plus className="h-4 w-4 text-gray-400" />
                  </button>
                </div>
                {editing === 'competences' && (
                  <div className="mb-4">
                    <div className="flex space-x-2">
                      <input
                        type="text"
                        value={editData.competences || ''}
                        onChange={(e) => setEditData({...editData, competences: e.target.value})}
                        className="flex-1 p-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                        placeholder="Nouvelle compétence"
                        autoFocus
                      />
                      <button 
                        onClick={() => {
                          if (editData.competences?.trim()) {
                            setUser((prev: any) => ({
                              ...prev,
                              competences: [...prev.competences, editData.competences.trim()]
                            }));
                          }
                          setEditing(null);
                        }}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                      >
                        Ajouter
                      </button>
                      <button onClick={cancelEdit} className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700">
                        Annuler
                      </button>
                    </div>
                  </div>
                )}
                <div className="flex flex-wrap gap-2">
                  {user.competences.map((competence: string, index: number) => (
                    <div key={index} className="group relative">
                      <span className="px-4 py-2 bg-blue-600/20 text-blue-300 rounded-full text-sm border border-blue-600/30 pr-8">
                        {competence}
                      </span>
                      <button 
                        onClick={() => {
                          setUser((prev: any) => ({
                            ...prev,
                            competences: prev.competences.filter((_: any, i: number) => i !== index)
                          }));
                        }}
                        className="absolute right-1 top-1/2 transform -translate-y-1/2 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <span className="text-xs text-white">×</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Certifications */}
              <div className="p-6 bg-gray-900/50 backdrop-blur-sm rounded-2xl border border-gray-800/50">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold">Certifications</h2>
                  <button 
                    onClick={() => startEditing('certification', {nom: '', organisme: '', annee: ''})}
                    className="p-2 hover:bg-gray-800/50 rounded-lg transition-all"
                  >
                    <Plus className="h-4 w-4 text-gray-400" />
                  </button>
                </div>
                {editing === 'certification' && (
                  <div className="mb-4 p-4 bg-gray-800/30 rounded-xl">
                    <div className="space-y-3">
                      <input
                        type="text"
                        value={editData.certification?.nom || ''}
                        onChange={(e) => setEditData({...editData, certification: {...editData.certification, nom: e.target.value}})}
                        className="w-full p-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                        placeholder="Nom de la certification"
                        autoFocus
                      />
                      <input
                        type="text"
                        value={editData.certification?.organisme || ''}
                        onChange={(e) => setEditData({...editData, certification: {...editData.certification, organisme: e.target.value}})}
                        className="w-full p-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                        placeholder="Organisme"
                      />
                      <input
                        type="text"
                        value={editData.certification?.annee || ''}
                        onChange={(e) => setEditData({...editData, certification: {...editData.certification, annee: e.target.value}})}
                        className="w-full p-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                        placeholder="Année"
                      />
                      <div className="flex justify-end space-x-2">
                        <button 
                          onClick={() => {
                            if (editData.certification?.nom?.trim()) {
                              setUser((prev: any) => ({
                                ...prev,
                                certifications: [...prev.certifications, editData.certification]
                              }));
                            }
                            setEditing(null);
                          }}
                          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                        >
                          Ajouter
                        </button>
                        <button onClick={cancelEdit} className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700">
                          Annuler
                        </button>
                      </div>
                    </div>
                  </div>
                )}
                <div className="space-y-4">
                  {user.certifications.map((cert: any, index: number) => (
                    <div key={index} className="group relative flex items-center space-x-4 p-4 bg-gray-800/30 rounded-xl">
                      <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-xl flex items-center justify-center">
                        <Award className="h-6 w-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-white">{cert.nom}</h3>
                        <p className="text-gray-400 text-sm">{cert.organisme} • {cert.annee}</p>
                      </div>
                      <button 
                        onClick={() => {
                          setUser((prev: any) => ({
                            ...prev,
                            certifications: prev.certifications.filter((_: any, i: number) => i !== index)
                          }));
                        }}
                        className="opacity-0 group-hover:opacity-100 p-2 bg-red-500 rounded-lg hover:bg-red-600 transition-all"
                      >
                        <span className="text-sm text-white">×</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'experience' && (
            <div className="space-y-6">
              <div className="p-6 bg-gray-900/50 backdrop-blur-sm rounded-2xl border border-gray-800/50">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold">Expérience professionnelle</h2>
                  <button 
                    onClick={() => startEditing('experience', {poste: '', entreprise: '', periode: '', description: ''})}
                    className="p-2 hover:bg-gray-800/50 rounded-lg transition-all"
                  >
                    <Plus className="h-4 w-4 text-gray-400" />
                  </button>
                </div>
                {editing === 'experience' && (
                  <div className="mb-6 p-4 bg-gray-800/30 rounded-xl">
                    <div className="space-y-3">
                      <input
                        type="text"
                        value={editData.experience?.poste || ''}
                        onChange={(e) => setEditData({...editData, experience: {...editData.experience, poste: e.target.value}})}
                        className="w-full p-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                        placeholder="Poste"
                        autoFocus
                      />
                      <input
                        type="text"
                        value={editData.experience?.entreprise || ''}
                        onChange={(e) => setEditData({...editData, experience: {...editData.experience, entreprise: e.target.value}})}
                        className="w-full p-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                        placeholder="Entreprise"
                      />
                      <input
                        type="text"
                        value={editData.experience?.periode || ''}
                        onChange={(e) => setEditData({...editData, experience: {...editData.experience, periode: e.target.value}})}
                        className="w-full p-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                        placeholder="Période (ex: 2020 - Présent)"
                      />
                      <textarea
                        value={editData.experience?.description || ''}
                        onChange={(e) => setEditData({...editData, experience: {...editData.experience, description: e.target.value}})}
                        className="w-full h-20 p-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500 resize-none"
                        placeholder="Description du poste"
                      />
                      <div className="flex justify-end space-x-2">
                        <button 
                          onClick={() => {
                            if (editData.experience?.poste?.trim()) {
                              setUser((prev: any) => ({
                                ...prev,
                                experience: [...prev.experience, editData.experience]
                              }));
                            }
                            setEditing(null);
                          }}
                          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                        >
                          Ajouter
                        </button>
                        <button onClick={cancelEdit} className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700">
                          Annuler
                        </button>
                      </div>
                    </div>
                  </div>
                )}
                <div className="space-y-6">
                  {user.experience.map((exp: any, index: number) => (
                    <div key={index} className="group relative flex space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center flex-shrink-0">
                        <Building className="h-6 w-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-white">{exp.poste}</h3>
                        <p className="text-blue-400 font-medium">{exp.entreprise}</p>
                        <p className="text-gray-400 text-sm mb-2">{exp.periode}</p>
                        <p className="text-gray-300">{exp.description}</p>
                      </div>
                      <button 
                        onClick={() => {
                          setUser((prev: any) => ({
                            ...prev,
                            experience: prev.experience.filter((_: any, i: number) => i !== index)
                          }));
                        }}
                        className="opacity-0 group-hover:opacity-100 p-2 bg-red-500 rounded-lg hover:bg-red-600 transition-all self-start"
                      >
                        <span className="text-sm text-white">×</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'activity' && (
            <div className="p-6 bg-gray-900/50 backdrop-blur-sm rounded-2xl border border-gray-800/50">
              <h2 className="text-xl font-semibold mb-6">Activité récente</h2>
              <div className="text-center py-12">
                <TrendingUp className="h-12 w-12 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400">Aucune activité récente</p>
              </div>
            </div>
          )}

          {activeTab === 'contact' && (
            <div className="space-y-6">
              <div className="p-6 bg-gray-900/50 backdrop-blur-sm rounded-2xl border border-gray-800/50">
                <h2 className="text-xl font-semibold mb-6">Informations de contact</h2>
                <div className="space-y-4">
                  <div className="flex items-center space-x-4 p-4 bg-gray-800/30 rounded-xl">
                    <Mail className="h-5 w-5 text-blue-400" />
                    <div>
                      <p className="text-white font-medium">{user.email}</p>
                      <p className="text-gray-400 text-sm">Email professionnel</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4 p-4 bg-gray-800/30 rounded-xl">
                    <Phone className="h-5 w-5 text-green-400" />
                    <div>
                      <p className="text-white font-medium">{user.telephone}</p>
                      <p className="text-gray-400 text-sm">Téléphone</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4 p-4 bg-gray-800/30 rounded-xl">
                    <Globe className="h-5 w-5 text-purple-400" />
                    <div>
                      <p className="text-white font-medium">{user.siteWeb}</p>
                      <p className="text-gray-400 text-sm">Site web</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};