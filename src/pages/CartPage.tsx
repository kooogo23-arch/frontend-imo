import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Minus, Trash2, ShoppingCart, CreditCard, Smartphone, X } from 'lucide-react';
import { useFavorites } from '../context/FavoritesContext';
import { apiService } from '../services/api';
import { Produit } from '../types';

export const CartPage: React.FC = () => {
  const navigate = useNavigate();
  const { cart, updateCartQuantity, removeFromCart, clearCart } = useFavorites();
  const [products, setProducts] = useState<Produit[]>([]);
  const [loading, setLoading] = useState(true);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  useEffect(() => {
    loadCartProducts();
  }, [cart]);

  const loadCartProducts = async () => {
    if (cart.length === 0) {
      setProducts([]);
      setLoading(false);
      return;
    }

    try {
      const productPromises = cart.map(item => 
        apiService.getProduit(item.productId).catch(() => null)
      );
      const results = await Promise.all(productPromises);
      const validProducts = results.filter(result => result !== null).map(result => result!.data);
      setProducts(validProducts);
    } catch (error) {
      console.error('Erreur chargement produits panier:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCartItem = (productId: string) => {
    return cart.find(item => item.productId === productId);
  };

  const calculateTotal = () => {
    return products.reduce((total, product) => {
      const cartItem = getCartItem(product._id);
      return total + (product.prix * (cartItem?.quantity || 0));
    }, 0);
  };

  const formatPrice = (price: number) => {
    return `${price.toLocaleString('fr-FR')} GNF`;
  };

  const handlePayment = (method: string) => {
    const total = calculateTotal();
    const message = `Bonjour, je souhaite commander pour ${formatPrice(total)} via ${method}`;
    const whatsappUrl = `https://wa.me/224622000000?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
    setShowPaymentModal(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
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
                  <ShoppingCart className="h-5 w-5" />
                  <span>Mon Panier</span>
                  {cart.length > 0 && (
                    <span className="bg-blue-500 text-white text-xs rounded-full px-2 py-1">
                      {cart.reduce((sum, item) => sum + item.quantity, 0)}
                    </span>
                  )}
                </h1>
              </div>
            </div>

            {cart.length > 0 && (
              <button
                onClick={clearCart}
                className="flex items-center space-x-2 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-xl transition-all text-sm"
              >
                <Trash2 className="h-4 w-4" />
                <span>Vider</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {cart.length === 0 ? (
          <div className="text-center py-20">
            <ShoppingCart className="h-16 w-16 text-gray-600 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-400 mb-2">Votre panier est vide</h2>
            <p className="text-gray-500 mb-6">Ajoutez des produits pour commencer vos achats</p>
            <button 
              onClick={() => navigate('/')}
              className="px-6 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-all"
            >
              Continuer les achats
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Liste des produits */}
            <div className="lg:col-span-2 space-y-4">
              {products.map((product) => {
                const cartItem = getCartItem(product._id);
                if (!cartItem) return null;

                return (
                  <div key={product._id} className="bg-gray-900/50 rounded-xl border border-gray-800 p-4">
                    <div className="flex items-center space-x-4">
                      <img
                        src={product.imageUrl}
                        alt={product.nom}
                        className="w-20 h-20 object-cover rounded-lg cursor-pointer"
                        onClick={() => navigate(`/product/${product._id}`)}
                      />
                      
                      <div className="flex-1">
                        <h3 
                          className="font-semibold text-white mb-1 cursor-pointer hover:text-blue-400 transition-colors"
                          onClick={() => navigate(`/product/${product._id}`)}
                        >
                          {product.nom}
                        </h3>
                        <p className="text-sm text-gray-400 mb-2">{product.ville}</p>
                        <div className="text-lg font-bold text-white">
                          {formatPrice(product.prix)}
                        </div>
                      </div>

                      <div className="flex items-center space-x-3">
                        <div className="flex items-center space-x-2 bg-gray-800 rounded-lg">
                          <button
                            onClick={() => updateCartQuantity(product._id, cartItem.quantity - 1)}
                            className="p-2 hover:bg-gray-700 rounded-lg transition-all"
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <span className="px-3 py-1 font-semibold">{cartItem.quantity}</span>
                          <button
                            onClick={() => updateCartQuantity(product._id, cartItem.quantity + 1)}
                            className="p-2 hover:bg-gray-700 rounded-lg transition-all"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>

                        <button
                          onClick={() => removeFromCart(product._id)}
                          className="p-2 text-red-400 hover:bg-red-900/20 rounded-lg transition-all"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-gray-700 flex justify-between items-center">
                      <span className="text-gray-400">Sous-total:</span>
                      <span className="font-bold text-white">
                        {formatPrice(product.prix * cartItem.quantity)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Résumé de commande */}
            <div className="lg:col-span-1">
              <div className="bg-gray-900/50 rounded-xl border border-gray-800 p-6 sticky top-24">
                <h3 className="text-xl font-semibold mb-6">Résumé de commande</h3>
                
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Articles ({cart.reduce((sum, item) => sum + item.quantity, 0)})</span>
                    <span className="text-white">{formatPrice(calculateTotal())}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Livraison</span>
                    <span className="text-green-400">Gratuite</span>
                  </div>
                  <div className="border-t border-gray-700 pt-4">
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total</span>
                      <span className="text-white">{formatPrice(calculateTotal())}</span>
                    </div>
                  </div>
                </div>

                <button 
                  onClick={() => setShowPaymentModal(true)}
                  className="w-full py-4 bg-gradient-to-r from-green-600 to-green-700 text-white font-semibold rounded-xl hover:from-green-700 hover:to-green-800 transition-all mb-4"
                >
                  Passer la commande
                </button>

                <button 
                  onClick={() => navigate('/')}
                  className="w-full py-3 border border-gray-600 text-white font-medium rounded-xl hover:bg-gray-800 transition-all"
                >
                  Continuer les achats
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modal de paiement */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 rounded-2xl border border-gray-700 w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-gray-700">
              <h3 className="text-xl font-semibold">Choisir le moyen de paiement</h3>
              <button 
                onClick={() => setShowPaymentModal(false)}
                className="p-2 hover:bg-gray-800 rounded-lg transition-all"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="p-6 space-y-3">
              <button
                onClick={() => handlePayment('Visa')}
                className="w-full flex items-center space-x-4 p-4 bg-gray-800 hover:bg-gray-700 rounded-xl transition-all"
              >
                <CreditCard className="h-6 w-6 text-blue-400" />
                <span className="font-medium">Visa</span>
              </button>
              
              <button
                onClick={() => handlePayment('Orange Money')}
                className="w-full flex items-center space-x-4 p-4 bg-gray-800 hover:bg-gray-700 rounded-xl transition-all"
              >
                <Smartphone className="h-6 w-6 text-orange-400" />
                <span className="font-medium">Orange Money</span>
              </button>
              
              <button
                onClick={() => handlePayment('Paycard')}
                className="w-full flex items-center space-x-4 p-4 bg-gray-800 hover:bg-gray-700 rounded-xl transition-all"
              >
                <CreditCard className="h-6 w-6 text-green-400" />
                <span className="font-medium">Paycard</span>
              </button>
            </div>
            
            <div className="p-6 pt-0">
              <div className="text-center text-sm text-gray-400 mb-4">
                Total: <span className="font-semibold text-white">{formatPrice(calculateTotal())}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};