import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, MapPin, Phone, User, CreditCard } from 'lucide-react';
import { apiService } from '../services/api';
import { SoftAlert } from '../components/SoftAlert';

export const OrderPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const productId = searchParams.get('productId');
  const quantity = parseInt(searchParams.get('quantity') || '1');
  
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState<{show: boolean, type: 'success' | 'error', message: string}>({show: false, type: 'success', message: ''});
  
  const [orderData, setOrderData] = useState({
    nom: '',
    telephone: '',
    adresse: '',
    quantite: quantity,
    methodePaiement: 'especes'
  });

  useEffect(() => {
    if (productId) {
      loadProduct();
    } else {
      navigate('/');
    }
  }, [productId]);

  const loadProduct = async () => {
    try {
      const response = await apiService.getProduit(productId!);
      setProduct(response.data);
    } catch (error) {
      setAlert({show: true, type: 'error', message: 'Erreur lors du chargement du produit'});
      setTimeout(() => navigate('/'), 2000);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const order = {
        produitId: productId,
        ...orderData,
        total: product.prix * orderData.quantite
      };

      // Simuler l'envoi de commande
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setAlert({show: true, type: 'success', message: 'Commande passée avec succès!'});
      setTimeout(() => navigate('/'), 2000);
    } catch (error) {
      setAlert({show: true, type: 'error', message: 'Erreur lors de la commande'});
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!product) return null;

  const total = product.prix * orderData.quantite;

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-black text-white">
      <div className="sticky top-0 z-50 bg-black/95 backdrop-blur-xl border-b border-gray-900">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center space-x-3">
            <button onClick={() => navigate(-1)} className="p-2 bg-gray-900/80 rounded-2xl hover:bg-gray-800 transition-all">
              <ArrowLeft className="h-5 w-5" />
            </button>
            <h1 className="text-lg font-bold">Passer Commande</h1>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Résumé produit */}
          <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-2xl p-6">
            <h2 className="text-xl font-semibold mb-4">Résumé de la commande</h2>
            <div className="flex space-x-4 mb-4">
              <img src={product.imageUrl} alt={product.nom} className="w-20 h-20 object-cover rounded-xl" />
              <div className="flex-1">
                <h3 className="font-semibold">{product.nom}</h3>
                <p className="text-gray-400 text-sm">{product.ville}</p>
                <p className="text-red-500 font-bold">{product.prix.toLocaleString()} GNF</p>
              </div>
            </div>
            
            <div className="space-y-3 border-t border-gray-700 pt-4">
              <div className="flex justify-between">
                <span>Prix unitaire:</span>
                <span>{product.prix.toLocaleString()} GNF</span>
              </div>
              <div className="flex justify-between">
                <span>Quantité:</span>
                <span>{orderData.quantite}</span>
              </div>
              <div className="flex justify-between font-bold text-lg border-t border-gray-700 pt-3">
                <span>Total:</span>
                <span className="text-red-500">{total.toLocaleString()} GNF</span>
              </div>
            </div>
          </div>

          {/* Formulaire commande */}
          <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-2xl p-6">
            <h2 className="text-xl font-semibold mb-4">Informations de livraison</h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  <User className="inline h-4 w-4 mr-1" />
                  Nom complet *
                </label>
                <input
                  type="text"
                  required
                  value={orderData.nom}
                  onChange={(e) => setOrderData({...orderData, nom: e.target.value})}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-red-500"
                  placeholder="Votre nom complet"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  <Phone className="inline h-4 w-4 mr-1" />
                  Téléphone *
                </label>
                <input
                  type="tel"
                  required
                  value={orderData.telephone}
                  onChange={(e) => setOrderData({...orderData, telephone: e.target.value})}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-red-500"
                  placeholder="+224 123 456 789"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  <MapPin className="inline h-4 w-4 mr-1" />
                  Adresse de livraison *
                </label>
                <textarea
                  required
                  value={orderData.adresse}
                  onChange={(e) => setOrderData({...orderData, adresse: e.target.value})}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-red-500 resize-none"
                  rows={3}
                  placeholder="Adresse complète de livraison"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Quantité
                </label>
                <input
                  type="number"
                  min="1"
                  max={product.stock}
                  value={orderData.quantite}
                  onChange={(e) => setOrderData({...orderData, quantite: parseInt(e.target.value)})}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  <CreditCard className="inline h-4 w-4 mr-1" />
                  Méthode de paiement
                </label>
                <select
                  value={orderData.methodePaiement}
                  onChange={(e) => setOrderData({...orderData, methodePaiement: e.target.value})}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-red-500"
                >
                  <option value="especes">Espèces à la livraison</option>
                  <option value="mobile">Mobile Money</option>
                  <option value="virement">Virement bancaire</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white font-bold rounded-xl transition-all"
              >
                {submitting ? 'Commande en cours...' : 'Confirmer la commande'}
              </button>
            </form>
          </div>
        </div>
      </div>

      <SoftAlert
        show={alert.show}
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({...alert, show: false})}
      />
    </div>
  );
};