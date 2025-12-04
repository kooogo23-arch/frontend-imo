import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronLeft, ChevronRight, MapPin, Phone, Mail, Shield, TrendingUp, Eye, Calendar, Star, Heart, Menu, X, ShoppingCart } from 'lucide-react';
import { Produit, Fournisseur } from '../types';
import { apiService } from '../services/api';

import { useFavorites } from '../context/FavoritesContext';


export const UnifiedProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToFavorites, removeFromFavorites, isFavorite, addToCart } = useFavorites();
  const [produit, setProduit] = useState<Produit | null>(null);
  const [fournisseur, setFournisseur] = useState<Fournisseur | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [realTimeData] = useState({
    priceChange: 4.7,
    viewsToday: produit?.vues || 57,
    priceVariation: 4689,
    marketDemand: 96,
    trend: 'Forte',
    lastUpdate: new Date().toLocaleTimeString('fr-FR', {hour: '2-digit', minute: '2-digit'})
  });

  useEffect(() => {
    if (id) {
      loadProductDetail();
    }
  }, [id]);



  const loadProductDetail = async () => {
    try {
      const produitRes = await apiService.getProduit(id!);
      setProduit(produitRes.data);
      
      // Incrémenter le compteur de vues
      try {
        await apiService.incrementVues(id!);
        // Mettre à jour le produit avec le nouveau nombre de vues
        setProduit(prev => prev ? { ...prev, vues: prev.vues + 1 } : null);
      } catch (viewError) {
        console.warn('Erreur incrémentation vues:', viewError);
      }
      
      if (produitRes.data.fournisseurId) {
        const fournisseurId = typeof produitRes.data.fournisseurId === 'object' 
          ? (produitRes.data.fournisseurId as any)._id || String(produitRes.data.fournisseurId)
          : produitRes.data.fournisseurId;
        const fournisseurRes = await apiService.getFournisseur(fournisseurId);
        setFournisseur(fournisseurRes.data);
      }
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price: number) => {
    return `${price.toLocaleString('fr-FR')} GNF`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 to-black flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!produit) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 to-black flex items-center justify-center text-white">
        <div className="text-center">
          <h2 className="text-xl mb-4">Produit non trouvé</h2>
          <button onClick={() => navigate(-1)} className="px-6 py-3 bg-white text-black rounded-xl">
            Retour
          </button>
        </div>
      </div>
    );
  }

  const allImages = [produit.imageUrl, ...(produit.images || [])];
  const allVideos = produit.videos || [];
  const allMedia = [...allImages, ...allVideos];
  const moyenneEtoiles = produit.notes.length > 0 ? produit.notes.reduce((a, b) => a + b, 0) / produit.notes.length : 0;
  
  const isVideo = (url: string) => {
    return url.includes('.mp4') || url.includes('.webm') || url.includes('.mov');
  };

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % allMedia.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + allMedia.length) % allMedia.length);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-black text-white">
      {/* Header unifié */}
      <div className="sticky top-0 z-50 bg-black/90 backdrop-blur-lg border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <button 
              onClick={() => navigate(-1)}
              className="p-2 bg-gray-800 rounded-full hover:bg-gray-700 transition-all"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            
            <h1 className="text-lg font-semibold truncate mx-4 hidden md:block">{produit.nom}</h1>
            

            

          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Section Images - Responsive */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
          {/* Media principale (Image/Vidéo) */}
          <div className="lg:col-span-3 relative bg-gray-900 rounded-2xl overflow-hidden" style={{ height: '400px' }}>
            {isVideo(allMedia[currentImageIndex]) ? (
              <video
                src={allMedia[currentImageIndex]}
                controls
                className="w-full h-full object-contain md:object-cover"
                poster={allImages[0]}
              >
                Votre navigateur ne supporte pas les vidéos.
              </video>
            ) : (
              <img
                src={allMedia[currentImageIndex]}
                alt={produit.nom}
                className="w-full h-full object-contain md:object-cover"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent md:hidden pointer-events-none"></div>
            
            {allMedia.length > 1 && (
              <>
                <button
                  onClick={prevImage}
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 p-3 bg-black/50 backdrop-blur-sm rounded-full hover:bg-black/70 transition-all"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  onClick={nextImage}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 p-3 bg-black/50 backdrop-blur-sm rounded-full hover:bg-black/70 transition-all"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
            
            {/* Indicateur type de média */}
            <div className="absolute top-4 left-4 px-3 py-1 bg-black/70 backdrop-blur-sm rounded-full text-xs font-medium">
              {isVideo(allMedia[currentImageIndex]) ? '🎥 Vidéo' : '📷 Image'} {currentImageIndex + 1}/{allMedia.length}
            </div>
          </div>
          
          {/* Grille miniatures - Desktop only */}
          {allMedia.length > 1 && (
            <div className="hidden lg:flex flex-col gap-3 overflow-y-auto p-4 bg-gray-800/50 rounded-2xl">
              <h3 className="text-sm font-semibold mb-2">Médias ({allMedia.length})</h3>
              <div className="grid grid-cols-2 gap-2">
                {allMedia.map((media, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`aspect-square rounded-lg overflow-hidden border-2 transition-all relative ${
                      index === currentImageIndex ? 'border-blue-500' : 'border-gray-600 hover:border-gray-400'
                    }`}
                  >
                    {isVideo(media) ? (
                      <>
                        <video src={media} className="w-full h-full object-cover" muted />
                        <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                          <div className="w-6 h-6 bg-white/80 rounded-full flex items-center justify-center">
                            <div className="w-0 h-0 border-l-[6px] border-l-black border-y-[3px] border-y-transparent ml-0.5"></div>
                          </div>
                        </div>
                      </>
                    ) : (
                      <img src={media} alt={`${produit.nom} ${index + 1}`} className="w-full h-full object-cover" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Miniatures mobiles */}
        {allMedia.length > 1 && (
          <div className="lg:hidden mb-6">
            <div className="flex space-x-2 overflow-x-auto pb-2">
              {allMedia.map((media, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentImageIndex(index)}
                  className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all relative ${
                    index === currentImageIndex ? 'border-blue-500' : 'border-gray-600'
                  }`}
                >
                  {isVideo(media) ? (
                    <>
                      <video src={media} className="w-full h-full object-cover" muted />
                      <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                        <div className="w-4 h-4 bg-white/80 rounded-full flex items-center justify-center">
                          <div className="w-0 h-0 border-l-[4px] border-l-black border-y-[2px] border-y-transparent ml-0.5"></div>
                        </div>
                      </div>
                    </>
                  ) : (
                    <img src={media} alt={`${produit.nom} ${index + 1}`} className="w-full h-full object-cover" />
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Contenu principal - Responsive Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Détails produit */}
          <div className="lg:col-span-2">
            <div className="p-6 md:p-8 rounded-2xl border border-gray-700 bg-gray-900/50 backdrop-blur-sm">
              <div className="flex flex-col md:flex-row md:items-start justify-between mb-6">
                <div className="flex-1 mb-4 md:mb-0">
                  <h1 className="text-2xl md:text-3xl font-bold mb-4">{produit.nom}</h1>
                  <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400 mb-6">
                    <div className="flex items-center space-x-1">
                      <MapPin className="h-4 w-4" />
                      <span>{produit.ville}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Eye className="h-4 w-4" />
                      <span>{produit.vues} vues</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span>{moyenneEtoiles.toFixed(1)}</span>
                    </div>
                  </div>
                </div>
                <div className="text-center md:text-right">
                  <div className="text-3xl md:text-4xl font-bold text-white mb-2">
                    {formatPrice(produit.prix)}
                  </div>
                  <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${
                    produit.stock > 0 ? 'bg-green-900 text-green-300' : 'bg-red-900 text-red-300'
                  }`}>
                    {produit.stock > 0 ? `Stock: ${produit.stock}` : 'Rupture'}
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-700 pt-6 mb-6">
                <h2 className="text-xl font-semibold mb-4">Description</h2>
                <p className="text-gray-300 leading-relaxed">{produit.description}</p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <button 
                  onClick={() => addToCart(produit._id, 1, produit.nom)}
                  className="flex-1 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all flex items-center justify-center space-x-2"
                >
                  <ShoppingCart className="h-5 w-5" />
                  <span>Ajouter au Panier</span>
                </button>
                <button 
                  onClick={() => {
                    if (isFavorite(produit._id)) {
                      removeFromFavorites(produit._id);
                    } else {
                      addToFavorites(produit._id);
                    }
                  }}
                  className={`px-6 py-4 rounded-xl font-semibold transition-all flex items-center justify-center ${
                    isFavorite(produit._id)
                      ? 'bg-red-600 text-white hover:bg-red-700'
                      : 'border border-gray-600 text-white hover:bg-gray-800'
                  }`}
                >
                  <Heart className={`h-5 w-5 ${isFavorite(produit._id) ? 'fill-current' : ''}`} />
                </button>
                <button 
                  onClick={() => navigate(`/order?productId=${produit._id}&quantity=1`)}
                  className="px-8 py-4 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 transition-all"
                >
                  Acheter
                </button>
              </div>
            </div>
          </div>

          {/* Informations fournisseur */}
          <div>
            {fournisseur && (
              <div className="p-6 rounded-2xl border border-gray-700 bg-gray-900/50 backdrop-blur-sm">
                <h2 className="text-xl font-semibold mb-6">Fournisseur</h2>
                
                <div className="flex items-center space-x-4 mb-6">
                  <button 
                    onClick={() => navigate(`/profile?userId=${fournisseur._id}&userType=fournisseur`)}
                    className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center hover:scale-105 transition-transform cursor-pointer"
                  >
                    <span className="text-white font-bold text-xl">{fournisseur.nom.charAt(0)}</span>
                  </button>
                  <div className="flex-1">
                    <button 
                      onClick={() => navigate(`/profile?userId=${fournisseur._id}&userType=fournisseur`)}
                      className="text-left hover:text-blue-400 transition-colors"
                    >
                      <h3 className="font-semibold text-white text-lg">{fournisseur.nom}</h3>
                    </button>
                    <div className="flex items-center space-x-2 text-sm text-green-400">
                      <Shield className="h-4 w-4" />
                      <span>Vérifié</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4 mb-6">
                  <div className="flex items-center space-x-3">
                    <MapPin className="h-5 w-5 text-gray-400" />
                    <span className="text-gray-300 text-sm">{fournisseur.adresse}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Phone className="h-5 w-5 text-gray-400" />
                    <span className="text-gray-300 text-sm">{fournisseur.telephone}</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <button 
                    onClick={() => {
                      const message = `Bonjour, je suis intéressé par votre produit: ${produit.nom} (${formatPrice(produit.prix)})`;
                      const whatsappUrl = `https://wa.me/224${fournisseur.telephone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(message)}`;
                      window.open(whatsappUrl, '_blank');
                    }}
                    className="w-full flex items-center justify-center space-x-2 py-3 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 transition-all"
                  >
                    <span>📱</span>
                    <span>WhatsApp</span>
                  </button>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <button 
                      onClick={() => navigate(`/messaging?product=${produit._id}&supplier=${fournisseur._id}`)}
                      className="flex items-center justify-center space-x-2 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-all"
                    >
                      <Phone className="h-4 w-4" />
                      <span className="text-sm">Message</span>
                    </button>
                    
                    <button 
                      onClick={() => {
                        const subject = `Demande pour: ${produit.nom}`;
                        const body = `Bonjour,\n\nJe suis intéressé par votre produit:\n- ${produit.nom}\n- Prix: ${formatPrice(produit.prix)}\n- Localisation: ${produit.ville}\n\nPouvez-vous me donner plus d'informations?\n\nCordialement`;
                        window.open(`mailto:${fournisseur.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`, '_self');
                      }}
                      className="flex items-center justify-center space-x-2 py-2 bg-gray-600 text-white font-medium rounded-lg hover:bg-gray-700 transition-all"
                    >
                      <Mail className="h-4 w-4" />
                      <span className="text-sm">Email</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Analytics temps réel - Responsive */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl border border-gray-700 bg-gray-900/50 backdrop-blur-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-blue-500/10 rounded-2xl">
                <TrendingUp className="h-6 w-6 text-blue-400" />
              </div>

            </div>
            <div className="text-2xl font-bold text-white mb-1">+{realTimeData.priceChange}%</div>
            <div className="text-sm text-gray-400">Évolution Prix</div>
          </div>

          <div className="p-6 rounded-2xl border border-gray-700 bg-gray-900/50 backdrop-blur-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-purple-500/10 rounded-2xl">
                <Eye className="h-6 w-6 text-purple-400" />
              </div>
              <div className="text-xs text-gray-500">{realTimeData.lastUpdate}</div>
            </div>
            <div className="text-2xl font-bold text-white mb-1">{produit?.vues || 0}</div>
            <div className="text-sm text-gray-400">Vues Totales</div>
          </div>

          <div className="p-6 rounded-2xl border border-gray-700 bg-gray-900/50 backdrop-blur-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-green-500/10 rounded-2xl">
                <TrendingUp className="h-6 w-6 text-green-400" />
              </div>
              <span className="text-xs text-green-400 font-medium">{realTimeData.trend}</span>
            </div>
            <div className="text-2xl font-bold text-white mb-1">{realTimeData.marketDemand}%</div>
            <div className="text-sm text-gray-400">Demande Marché</div>
          </div>

          <div className="p-6 rounded-2xl border border-gray-700 bg-gray-900/50 backdrop-blur-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-orange-500/10 rounded-2xl">
                <MapPin className="h-6 w-6 text-orange-400" />
              </div>
              <div className="text-xs text-gray-500">Variation</div>
            </div>
            <div className="text-2xl font-bold text-white mb-1">+{realTimeData.priceVariation.toLocaleString()}</div>
            <div className="text-sm text-gray-400">GNF</div>
          </div>
        </div>
      </div>


    </div>
  );
};