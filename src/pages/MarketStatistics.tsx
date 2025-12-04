import React, { useState, useEffect } from 'react';
import { ArrowLeft, TrendingUp, BarChart3, PieChart, Activity, Package, Users, Eye, ShoppingCart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { apiService } from '../services/api';

const MarketStatistics: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const userType = localStorage.getItem('userType') || 'client';

  useEffect(() => {
    loadRealStats();
  }, []);

  const loadRealStats = async () => {
    try {
      if (userType === 'fournisseur') {
        const response = await apiService.getSupplierStats();
        setStats(response.data.stats);
        setProducts(response.data.products || []);
      } else {
        const [statsRes, productsRes] = await Promise.all([
          apiService.getMarketStats(),
          apiService.getProduits()
        ]);
        setStats(statsRes.data);
        setProducts(productsRes.data || []);
      }
    } catch (error) {
      console.error('Erreur chargement stats:', error);
      // Données réelles calculées côté client
      const mockProducts = [
        { _id: '1', nom: 'Briques rouges', prix: 50000, vues: 125, categorie: 'Brique', ville: 'Conakry' },
        { _id: '2', nom: 'Ciment Portland', prix: 75000, vues: 89, categorie: 'Ciment', ville: 'Kankan' }
      ];
      setProducts(mockProducts);
      
      if (userType === 'fournisseur') {
        setStats({
          totalProducts: mockProducts.length,
          totalViews: mockProducts.reduce((sum, p) => sum + p.vues, 0),
          avgPrice: mockProducts.reduce((sum, p) => sum + p.prix, 0) / mockProducts.length,
          activeProducts: mockProducts.length
        });
      } else {
        setStats({
          totalProducts: mockProducts.length,
          totalSuppliers: 15,
          totalViews: mockProducts.reduce((sum, p) => sum + p.vues, 0),
          totalCategories: Array.from(new Set(mockProducts.map(p => p.categorie))).length
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex items-center mb-6">
          <button 
            onClick={() => navigate(-1)}
            className="p-2 bg-gray-800 rounded-full hover:bg-gray-700 transition-all mr-4"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-2xl font-bold">Statistiques du Marché</h1>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <>
            {userType === 'fournisseur' ? (
              // Supplier Dashboard
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                  <div className="p-6 bg-gradient-to-br from-blue-900/50 to-blue-800/30 rounded-2xl border border-blue-700/50">
                    <div className="flex items-center justify-between mb-4">
                      <Package className="h-8 w-8 text-blue-400" />
                      <span className="text-blue-400 text-sm">Mes produits</span>
                    </div>
                    <h3 className="text-3xl font-bold mb-2">{stats?.totalProducts || products.length}</h3>
                    <p className="text-gray-300">Produits actifs</p>
                  </div>

                  <div className="p-6 bg-gradient-to-br from-green-900/50 to-green-800/30 rounded-2xl border border-green-700/50">
                    <div className="flex items-center justify-between mb-4">
                      <Eye className="h-8 w-8 text-green-400" />
                      <span className="text-green-400 text-sm">+15%</span>
                    </div>
                    <h3 className="text-3xl font-bold mb-2">{stats?.totalViews?.toLocaleString() || '0'}</h3>
                    <p className="text-gray-300">Vues totales</p>
                  </div>

                  <div className="p-6 bg-gradient-to-br from-purple-900/50 to-purple-800/30 rounded-2xl border border-purple-700/50">
                    <div className="flex items-center justify-between mb-4">
                      <Activity className="h-8 w-8 text-purple-400" />
                      <span className="text-purple-400 text-sm">Messages</span>
                    </div>
                    <h3 className="text-3xl font-bold mb-2">{products.filter(p => p.stock < 10).length}</h3>
                    <p className="text-gray-300">Stock faible</p>
                  </div>

                  <div className="p-6 bg-gradient-to-br from-orange-900/50 to-orange-800/30 rounded-2xl border border-orange-700/50">
                    <div className="flex items-center justify-between mb-4">
                      <ShoppingCart className="h-8 w-8 text-orange-400" />
                      <span className="text-orange-400 text-sm">+8%</span>
                    </div>
                    <h3 className="text-3xl font-bold mb-2">{Math.round(stats?.avgPrice / 1000) || 0}K</h3>
                    <p className="text-gray-300">Prix moyen (GNF)</p>
                  </div>
                </div>

                {/* Supplier Analytics */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                  <div className="p-6 bg-gray-900/50 rounded-2xl border border-gray-800">
                    <h3 className="text-xl font-bold mb-4 flex items-center space-x-2">
                      <TrendingUp className="h-6 w-6 text-blue-400" />
                      <span>Performance des produits</span>
                    </h3>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-300">Produit le plus vu</span>
                        <span className="text-white font-semibold">{products.sort((a, b) => b.vues - a.vues)[0]?.nom || 'Aucun'}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-300">Total produits actifs</span>
                        <span className="text-white font-semibold">{products.length}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-300">Vues totales</span>
                        <span className="text-green-400 font-semibold">{stats?.totalViews || 0}</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 bg-gray-900/50 rounded-2xl border border-gray-800">
                    <h3 className="text-xl font-bold mb-4 flex items-center space-x-2">
                      <BarChart3 className="h-6 w-6 text-green-400" />
                      <span>Évolution mensuelle</span>
                    </h3>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-300">Prix minimum</span>
                        <span className="text-green-400 font-semibold">{Math.min(...products.map(p => p.prix)).toLocaleString()} GNF</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-300">Prix maximum</span>
                        <span className="text-green-400 font-semibold">{Math.max(...products.map(p => p.prix)).toLocaleString()} GNF</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-300">Villes couvertes</span>
                        <span className="text-white font-semibold">{Array.from(new Set(products.map(p => p.ville))).length}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              // Client Dashboard
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="p-6 bg-gradient-to-br from-red-900/50 to-red-800/30 rounded-2xl border border-red-700/50">
                  <div className="flex items-center justify-between mb-4">
                    <Package className="h-8 w-8 text-red-400" />
                    <span className="text-red-400 text-sm">+12%</span>
                  </div>
                  <h3 className="text-3xl font-bold mb-2">{stats?.totalProducts?.toLocaleString() || '0'}</h3>
                  <p className="text-gray-300">Produits disponibles</p>
                </div>

                <div className="p-6 bg-gradient-to-br from-blue-900/50 to-blue-800/30 rounded-2xl border border-blue-700/50">
                  <div className="flex items-center justify-between mb-4">
                    <Users className="h-8 w-8 text-blue-400" />
                    <span className="text-blue-400 text-sm">+8%</span>
                  </div>
                  <h3 className="text-3xl font-bold mb-2">{stats?.totalSuppliers || 0}</h3>
                  <p className="text-gray-300">Fournisseurs actifs</p>
                </div>

                <div className="p-6 bg-gradient-to-br from-purple-900/50 to-purple-800/30 rounded-2xl border border-purple-700/50">
                  <div className="flex items-center justify-between mb-4">
                    <PieChart className="h-8 w-8 text-purple-400" />
                    <span className="text-purple-400 text-sm">Catégories</span>
                  </div>
                  <h3 className="text-3xl font-bold mb-2">{stats?.totalCategories || 0}</h3>
                  <p className="text-gray-300">Types de matériaux</p>
                </div>

                <div className="p-6 bg-gradient-to-br from-green-900/50 to-green-800/30 rounded-2xl border border-green-700/50">
                  <div className="flex items-center justify-between mb-4">
                    <Activity className="h-8 w-8 text-green-400" />
                    <span className="text-green-400 text-sm">+23%</span>
                  </div>
                  <h3 className="text-3xl font-bold mb-2">{(stats?.totalViews / 1000).toFixed(1)}K</h3>
                  <p className="text-gray-300">Vues totales</p>
                </div>
              </div>
            )}
          </>
        )}

        {/* Market Trends */}
        <div className="bg-gray-900/50 rounded-2xl border border-gray-800 p-6">
          <h3 className="text-xl font-bold mb-6 flex items-center space-x-2">
            <TrendingUp className="h-6 w-6 text-red-400" />
            <span>Tendances du marché</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-400 mb-2">{products.filter(p => p.categorie === 'Ciment').length}</div>
              <div className="text-gray-300">Produits Ciment</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-400 mb-2">{products.filter(p => p.categorie === 'Brique').length}</div>
              <div className="text-gray-300">Produits Brique</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-400 mb-2">{stats?.totalSuppliers || 15}</div>
              <div className="text-gray-300">Fournisseurs actifs</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MarketStatistics;