import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Bell, BarChart3, MessageCircle, User, Grid, List, MapPin, Eye, Star, Heart, ShoppingCart, Package } from 'lucide-react';
import { Produit } from '../types';
import { apiService } from '../services/api';
import { useNotifications } from '../context/NotificationContext';
import { useFavorites } from '../context/FavoritesContext';


export const UnifiedHomePage: React.FC = () => {
  const navigate = useNavigate();
  const { unreadCount } = useNotifications();
  const { favorites, addToFavorites, removeFromFavorites, isFavorite, addToCart, cartTotal } = useFavorites();
  const [produits, setProduits] = useState<Produit[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');


  const [userType, setUserType] = useState<string>('');

  useEffect(() => {
    const type = localStorage.getItem('userType') || '';
    setUserType(type);
  }, []);

  const categories = [
    'Tous',
    'Brique',
    'Acier', 
    'Béton',
    'Fer',
    'Ciment',
    'Finition'
  ];

  const loadProduits = React.useCallback(async () => {
    try {
      setLoading(true);
      const response = await apiService.getProduits();
      setProduits(response.data);
    } catch (error: any) {
      console.error('Erreur chargement produits:', error);
      if (error.isMockMode) {
        // Mock data when backend is down
        setProduits([
          {
            _id: '1',
            nom: 'Briques rouges premium',
            description: 'Briques de haute qualité',
            prix: 50000,
            ville: 'Conakry',
            categorie: 'Brique',
            fournisseurId: 'mock-fournisseur-1',
            imageUrl: 'https://via.placeholder.com/300x200',
            images: ['https://via.placeholder.com/300x200'],
            videos: [],
            vues: 125,
            datePublication: new Date(),
            notes: [4, 5, 4],
            stock: 100,
            statut: 'actif'
          },
          {
            _id: '2',
            nom: 'Ciment Portland',
            description: 'Ciment de qualité supérieure',
            prix: 75000,
            ville: 'Kankan',
            categorie: 'Ciment',
            fournisseurId: 'mock-fournisseur-2',
            imageUrl: 'https://via.placeholder.com/300x200',
            images: ['https://via.placeholder.com/300x200'],
            videos: [],
            vues: 89,
            datePublication: new Date(),
            notes: [5, 4, 5],
            stock: 50,
            statut: 'actif'
          }
        ]);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    
    if (mounted) {
      loadProduits();
    }
    
    return () => {
      mounted = false;
    };
  }, [loadProduits]);

  const handleSearch = React.useCallback(async (query: string) => {
    if (!query.trim()) {
      loadProduits();
      return;
    }
    
    try {
      const response = await apiService.searchProduits(query);
      setProduits(response.data);
    } catch (error) {
      console.error('Erreur de recherche:', error);
      // Fallback to local filtering if search API fails
      const filtered = produits.filter(p => 
        p.nom.toLowerCase().includes(query.toLowerCase()) ||
        p.description.toLowerCase().includes(query.toLowerCase())
      );
      setProduits(filtered);
    }
  }, [loadProduits, produits]);

  const filteredProduits = React.useMemo(() => {
    return produits.filter(produit => {
      const matchesSearch = produit.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           produit.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === '' || selectedCategory === 'Tous' || 
                             produit.categorie === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [produits, searchTerm, selectedCategory]);

  const formatPrice = (price: number) => {
    return `${price.toLocaleString('fr-FR')} GNF`;
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header Premium Mobile-First */}
      <header className="sticky top-0 z-50 bg-black/95 backdrop-blur-xl border-b border-gray-900">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {/* Logo Premium */}
            <div 
              className="flex items-center space-x-3 cursor-pointer hover:opacity-80 transition-opacity"
              onClick={() => navigate('/')}
            >
              <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-red-800 rounded-2xl flex items-center justify-center shadow-lg shadow-red-500/25">
                <span className="text-white font-black text-xl tracking-tight">I</span>
              </div>
              <div>
                <h1 className="text-xl md:text-2xl font-black tracking-tight">IMMO</h1>
                <p className="text-xs text-gray-500 font-medium">Plateforme de vente immobilière</p>
              </div>
            </div>

            {/* Search Bar - Desktop */}
            <div className="hidden md:flex flex-1 max-w-2xl mx-8">
              <div className="relative w-full">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-500" />
                <input
                  type="text"
                  placeholder="Rechercher des matériaux..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    handleSearch(e.target.value);
                  }}
                  className="w-full pl-12 pr-4 py-3 bg-gray-900/80 border border-gray-800 rounded-2xl text-white placeholder-gray-500 focus:outline-none focus:border-red-500 focus:bg-gray-900 transition-all backdrop-blur-sm"
                />
              </div>
            </div>

            {/* Actions Premium */}
            <div className="flex items-center space-x-2">
              {/* Mobile Actions */}
              <div className="flex md:hidden items-center space-x-2">
                <button 
                  onClick={() => navigate('/notifications')}
                  className="relative p-3 bg-gray-900/80 backdrop-blur-sm rounded-2xl hover:bg-gray-800 transition-all"
                >
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center font-bold">
                      {unreadCount}
                    </span>
                  )}
                </button>
                <button 
                  onClick={() => navigate('/market')}
                  className="p-3 bg-gray-900/80 backdrop-blur-sm rounded-2xl hover:bg-gray-800 transition-all"
                >
                  <BarChart3 className="h-5 w-5" />
                </button>
                <button 
                  onClick={() => navigate('/profile')}
                  className="relative p-1 bg-gray-900/80 backdrop-blur-sm rounded-2xl hover:bg-gray-800 transition-all"
                >
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                    <User className="h-4 w-4 text-white" />
                  </div>
                </button>
              </div>
              
              {/* Desktop Actions */}
              <div className="hidden md:flex items-center space-x-3">
                {userType === 'fournisseur' && (
                  <>
                    <button 
                      onClick={() => navigate('/my-products')}
                      className="flex items-center space-x-2 px-4 py-2 bg-gray-900/80 backdrop-blur-sm rounded-2xl hover:bg-gray-800 transition-all border border-gray-700"
                    >
                      <Package className="h-4 w-4" />
                      <span className="text-sm font-medium">Mes Produits</span>
                    </button>
                    <button 
                      onClick={() => navigate('/add-product')}
                      className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-2xl hover:from-red-700 hover:to-red-800 transition-all shadow-lg shadow-red-500/25"
                    >
                      <span className="text-lg font-black">+</span>
                      <span className="text-sm font-bold">Ajouter</span>
                    </button>
                  </>
                )}
                <button 
                  onClick={() => navigate('/market')}
                  className="relative p-3 bg-gray-900/80 backdrop-blur-sm rounded-2xl hover:bg-gray-800 transition-all"
                >
                  <BarChart3 className="h-5 w-5" />
                </button>
                <button 
                  onClick={() => navigate('/notifications')}
                  className="relative p-3 bg-gray-900/80 backdrop-blur-sm rounded-2xl hover:bg-gray-800 transition-all"
                >
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
                      {unreadCount}
                    </span>
                  )}
                </button>
                <button 
                  onClick={() => navigate('/messaging')}
                  className="relative p-3 bg-gray-900/80 backdrop-blur-sm rounded-2xl hover:bg-gray-800 transition-all"
                >
                  <MessageCircle className="h-5 w-5" />
                </button>
                {cartTotal > 0 && (
                  <button 
                    onClick={() => navigate('/cart')}
                    className="relative p-3 bg-gray-900/80 backdrop-blur-sm rounded-2xl hover:bg-gray-800 transition-all"
                  >
                    <ShoppingCart className="h-5 w-5" />
                    <span className="absolute -top-1 -right-1 bg-blue-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
                      {cartTotal}
                    </span>
                  </button>
                )}
                <button 
                  onClick={() => navigate('/profile')}
                  className="relative p-1 bg-gray-900/80 backdrop-blur-sm rounded-2xl hover:bg-gray-800 transition-all"
                >
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                    <User className="h-4 w-4 text-white" />
                  </div>
                </button>
              </div>


            </div>
          </div>

          {/* Mobile Search Premium */}
          <div className="md:hidden mt-4">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-500" />
              <input
                type="text"
                placeholder="Rechercher matériaux, ville..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  handleSearch(e.target.value);
                }}
                className="w-full pl-12 pr-4 py-4 bg-gray-900/80 border border-gray-800 rounded-2xl text-white placeholder-gray-500 focus:outline-none focus:border-red-500 focus:bg-gray-900 transition-all backdrop-blur-sm"
              />
            </div>
          </div>
        </div>


      </header>

      {/* Filters Premium Mobile-First */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Categories Premium */}
        <div className="mb-6">
          <div className="flex overflow-x-auto pb-2 gap-3 scrollbar-hide">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category === 'Tous' ? '' : category)}
                className={`flex-shrink-0 px-6 py-3 rounded-2xl text-sm font-semibold transition-all shadow-lg ${
                  (selectedCategory === '' && category === 'Tous') || selectedCategory === category
                    ? 'bg-red-600 text-white shadow-red-500/25'
                    : 'bg-gray-900/80 text-gray-300 hover:bg-gray-800 backdrop-blur-sm border border-gray-800'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
        

        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">

          {/* View Controls */}
          <div className="flex items-center space-x-3">

            
            <div className="flex bg-gray-800 rounded-xl p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg transition-all ${
                  viewMode === 'grid' ? 'bg-blue-500 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                <Grid className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition-all ${
                  viewMode === 'list' ? 'bg-blue-500 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Products Grid Premium Mobile-First */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className={`${
            viewMode === 'grid' 
              ? 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-6' 
              : 'space-y-4'
          }`}>
            {filteredProduits.map((produit) => (
              <div
                key={produit._id}
                className={`${
                  viewMode === 'list' 
                    ? 'flex items-center space-x-4 p-4 bg-gray-900/50 rounded-xl border border-gray-800 hover:border-gray-700 transition-all cursor-pointer'
                    : ''
                }`}
                onClick={() => navigate(`/product/${produit._id}`)}
              >
                {viewMode === 'grid' ? (
                  <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-2xl overflow-hidden hover:border-gray-700 transition-all shadow-xl hover:shadow-2xl group">
                    <div className="relative">
                      <img
                        src={produit.imageUrl}
                        alt={produit.nom}
                        className="w-full h-32 md:h-48 object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-2 right-2 w-3 h-3 bg-green-500 rounded-full shadow-lg"></div>
                    </div>
                    <div className="p-3 md:p-4">
                      <h3 className="font-bold text-white text-sm md:text-base mb-2 line-clamp-2">{produit.nom}</h3>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-1">
                          <MapPin className="h-3 w-3 text-gray-500" />
                          <span className="text-xs text-gray-400 font-medium">{produit.ville}</span>
                        </div>
                        <div className="flex items-center space-x-2 text-xs text-gray-400">
                          <div className="flex items-center space-x-1">
                            <Eye className="h-3 w-3" />
                            <span>{produit.vues}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Heart className={`h-3 w-3 ${isFavorite(produit._id) ? 'fill-red-400 text-red-400' : ''}`} />
                            <span>{favorites.filter((id: string) => id === produit._id).length}</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-red-500 font-black text-sm md:text-lg">
                        {formatPrice(produit.prix)}
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    <img
                      src={produit.imageUrl}
                      alt={produit.nom}
                      className="w-20 h-20 object-cover rounded-lg"
                    />
                    <div className="flex-1">
                      <h3 className="font-semibold text-white mb-1">{produit.nom}</h3>
                      <div className="flex items-center space-x-4 text-sm text-gray-400 mb-2">
                        <div className="flex items-center space-x-1">
                          <MapPin className="h-3 w-3" />
                          <span>{produit.ville}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Eye className="h-3 w-3" />
                          <span>{produit.vues}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                          <span>{produit.notes.length > 0 ? (produit.notes.reduce((a, b) => a + b, 0) / produit.notes.length).toFixed(1) : '0'}</span>
                        </div>
                      </div>
                      <div className="text-lg font-bold text-white">{formatPrice(produit.prix)}</div>
                    </div>
                    <div className="flex flex-col space-y-2">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          if (isFavorite(produit._id)) {
                            removeFromFavorites(produit._id);
                          } else {
                            addToFavorites(produit._id);
                          }
                        }}
                        className={`p-2 rounded-lg transition-all ${
                          isFavorite(produit._id) 
                            ? 'bg-red-600 text-white' 
                            : 'bg-gray-800 hover:bg-gray-700'
                        }`}
                      >
                        <Heart className={`h-4 w-4 ${isFavorite(produit._id) ? 'fill-current' : ''}`} />
                      </button>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          addToCart(produit._id, 1, produit.nom);
                        }}
                        className="p-2 bg-blue-500 rounded-lg hover:bg-blue-600 transition-all"
                      >
                        <ShoppingCart className="h-4 w-4" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}

        {filteredProduits.length === 0 && !loading && (
          <div className="text-center py-20">
            <div className="text-gray-400 mb-4">Aucun produit trouvé</div>
            <button 
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('');
                loadProduits();
              }}
              className="px-6 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-all"
            >
              Réinitialiser les filtres
            </button>
          </div>
        )}
      </div>
      
      {/* Footer Mobile Premium */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-black/95 backdrop-blur-xl border-t border-gray-900 px-4 py-3 z-50">
        <div className="flex items-center justify-around">
          <button 
            onClick={() => navigate('/cart')}
            className="flex flex-col items-center space-y-1 p-2 relative"
          >
            <ShoppingCart className="h-6 w-6 text-white" />
            {cartTotal > 0 && (
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                <span className="text-xs font-bold text-white">{cartTotal}</span>
              </div>
            )}
            <span className="text-xs font-medium text-white">Panier</span>
          </button>
          
          <button 
            onClick={() => navigate('/messaging')}
            className="flex flex-col items-center space-y-1 p-2 relative"
          >
            <MessageCircle className="h-6 w-6 text-white" />
            <span className="text-xs font-medium text-white">Messages</span>
          </button>
          
          {userType === 'fournisseur' ? (
            <>
              <button 
                onClick={() => navigate('/my-products')}
                className="flex flex-col items-center space-y-1 p-2"
              >
                <Package className="h-6 w-6 text-white" />
                <span className="text-xs font-medium text-white">Mes Produits</span>
              </button>
              
              <button 
                onClick={() => navigate('/add-product')}
                className="flex flex-col items-center space-y-1 p-2 bg-red-600 rounded-2xl px-4 py-3 shadow-lg shadow-red-500/25"
              >
                <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                  <span className="text-red-600 font-black text-lg">+</span>
                </div>
                <span className="text-xs font-bold text-white">Ajouter</span>
              </button>
            </>
          ) : (
            <button 
              onClick={() => navigate('/market')}
              className="flex flex-col items-center space-y-1 p-2"
            >
              <BarChart3 className="h-6 w-6 text-white" />
              <span className="text-xs font-medium text-white">Marché</span>
            </button>
          )}
          

        </div>
      </div>
      
      {/* Bottom Padding for Mobile Footer */}
      <div className="md:hidden h-20"></div>
    </div>
  );
};