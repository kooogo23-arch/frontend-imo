import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Edit, Trash2, Eye, Plus, Search } from 'lucide-react';
import { apiService } from '../services/api';
import { Produit } from '../types';

export const MyProductsPage: React.FC = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Produit[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const userType = localStorage.getItem('userType');
    if (userType !== 'fournisseur') {
      navigate('/');
      return;
    }
    loadProducts();
  }, [navigate]);

  const loadProducts = async () => {
    try {
      const response = await apiService.getMyProducts();
      setProducts(response.data);
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce produit ?')) return;
    
    try {
      await apiService.deleteProduct(id);
      setProducts(products.filter(p => p._id !== id));
    } catch (error) {
      console.error('Erreur:', error);
      alert('Erreur lors de la suppression');
    }
  };

  const filteredProducts = products.filter(product =>
    product.nom.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatPrice = (price: number) => {
    return `${price.toLocaleString('fr-FR')} GNF`;
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-black/95 backdrop-blur-xl border-b border-gray-900">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <button 
                onClick={() => navigate(-1)}
                className="p-2 bg-gray-900/80 rounded-2xl hover:bg-gray-800 transition-all"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-lg font-bold">Mes Produits</h1>
                <p className="text-sm text-gray-400">{products.length} produits</p>
              </div>
            </div>
            
            <button
              onClick={() => navigate('/add-product')}
              className="flex items-center space-x-2 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-2xl transition-all"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Ajouter</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6 pb-24">
        {/* Search */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-500" />
            <input
              type="text"
              placeholder="Rechercher mes produits..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-900/80 border border-gray-800 rounded-2xl text-white focus:outline-none focus:border-red-500"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {filteredProducts.map((product) => (
              <div key={product._id} className="bg-gray-900/60 border border-gray-800 rounded-2xl overflow-hidden">
                <div className="relative">
                  <img
                    src={product.imageUrl}
                    alt={product.nom}
                    className="w-full h-40 sm:h-48 object-cover"
                  />
                  <div className={`absolute top-2 right-2 w-3 h-3 rounded-full ${
                    product.statut === 'actif' ? 'bg-green-500' : 'bg-red-500'
                  }`}></div>
                </div>
                
                <div className="p-3 sm:p-4">
                  <h3 className="font-bold text-white mb-2 line-clamp-2 text-sm sm:text-base">{product.nom}</h3>
                  <p className="text-gray-400 text-xs sm:text-sm mb-3 line-clamp-2">{product.description}</p>
                  
                  <div className="flex items-center justify-between mb-3 sm:mb-4">
                    <span className="text-red-500 font-bold text-sm sm:text-lg">{formatPrice(product.prix)}</span>
                    <span className="text-gray-400 text-xs sm:text-sm">Stock: {product.stock}</span>
                  </div>
                  
                  <div className="flex items-center space-x-1 sm:space-x-2">
                    <button
                      onClick={() => navigate(`/product/${product._id}`)}
                      className="flex-1 flex items-center justify-center space-x-1 py-2 bg-gray-800 hover:bg-gray-700 rounded-xl transition-all"
                    >
                      <Eye className="h-3 w-3 sm:h-4 sm:w-4" />
                      <span className="text-xs sm:text-sm">Voir</span>
                    </button>
                    
                    <button
                      onClick={() => navigate(`/edit-product/${product._id}`)}
                      className="flex-1 flex items-center justify-center space-x-1 py-2 bg-blue-600 hover:bg-blue-700 rounded-xl transition-all"
                    >
                      <Edit className="h-3 w-3 sm:h-4 sm:w-4" />
                      <span className="text-xs sm:text-sm">Modifier</span>
                    </button>
                    
                    <button
                      onClick={() => handleDelete(product._id)}
                      className="p-2 bg-red-600 hover:bg-red-700 rounded-xl transition-all"
                    >
                      <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {filteredProducts.length === 0 && !loading && (
          <div className="text-center py-20">
            <div className="text-gray-400 mb-4">
              {searchTerm ? 'Aucun produit trouvé' : 'Vous n\'avez pas encore de produits'}
            </div>
            <button 
              onClick={() => navigate('/add-product')}
              className="px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-all"
            >
              Ajouter votre premier produit
            </button>
          </div>
        )}
      </div>
    </div>
  );
};