import React, { useState, useEffect } from 'react';
import { Eye, Clock, Star, Mail, MapPin, Package, ArrowLeft, Shield, Truck, MessageCircle, Heart, Share2 } from 'lucide-react';
import { Produit, Fournisseur } from '../types';
import { apiService } from '../services/api';

interface ProductDetailProps {
  productId: string;
  onBack: () => void;
  onContact: (fournisseurId: string) => void;
  onSubscribe?: () => void;
}

export const ProductDetail: React.FC<ProductDetailProps> = ({ productId, onBack, onContact, onSubscribe }) => {
  const [produit, setProduit] = useState<Produit | null>(null);
  const [fournisseur, setFournisseur] = useState<Fournisseur | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    loadProductDetail();
  }, [productId]);

  const loadProductDetail = async () => {
    try {
      const produitRes = await apiService.getProduit(productId);
      setProduit(produitRes.data);
      
      if (produitRes.data.fournisseurId) {
        const fournisseurRes = await apiService.getFournisseur(produitRes.data.fournisseurId);
        setFournisseur(fournisseurRes.data);
      }
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="flex justify-center py-12"><div className="text-xl">Chargement...</div></div>;
  if (!produit) return <div className="text-center py-12">Produit non trouvé</div>;

  const moyenneEtoiles = produit.notes.length > 0 ? produit.notes.reduce((a, b) => a + b, 0) / produit.notes.length : 0;
  const joursDepuisPublication = Math.floor((new Date().getTime() - new Date(produit.datePublication).getTime()) / (1000 * 3600 * 24));

  const allImages = [produit.imageUrl, ...(produit.images || [])];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <button onClick={onBack} className="flex items-center space-x-2 text-blue-600 hover:text-blue-700">
            <ArrowLeft className="h-5 w-5" />
            <span>Retour aux produits</span>
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Images Section */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg p-4">
              <img 
                src={allImages[selectedImage]} 
                alt={produit.nom} 
                className="w-full h-96 object-cover rounded-lg mb-4" 
              />
              <div className="grid grid-cols-5 gap-2">
                {allImages.map((img, index) => (
                  <img 
                    key={index}
                    src={img} 
                    alt={`${produit.nom} ${index + 1}`}
                    className={`w-full h-16 object-cover rounded cursor-pointer border-2 ${
                      selectedImage === index ? 'border-blue-500' : 'border-gray-200'
                    }`}
                    onClick={() => setSelectedImage(index)}
                  />
                ))}
              </div>
              {produit.videos && produit.videos.length > 0 && (
                <div className="mt-4">
                  <video controls className="w-full rounded-lg">
                    <source src={produit.videos[0]} type="video/mp4" />
                  </video>
                </div>
              )}
            </div>
          </div>

          {/* Product Info */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg p-6 space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">{produit.nom}</h1>
                <div className="flex items-center space-x-4 text-sm text-gray-500 mb-4">
                  <span className="flex items-center space-x-1">
                    <Eye className="h-4 w-4" />
                    <span>{produit.vues}</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span>{moyenneEtoiles.toFixed(1)}</span>
                  </span>
                  <span className="text-green-600">✓ Vérifié</span>
                </div>
              </div>

              <div className="border-t pt-4">
                <div className="text-3xl font-bold text-red-600 mb-2">{produit.prix}€</div>
                <div className="text-sm text-gray-500 mb-4">Prix unitaire</div>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Stock disponible:</span>
                    <span className={`font-medium ${produit.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {produit.stock > 0 ? `${produit.stock} unités` : 'Rupture'}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Quantité:</span>
                    <div className="flex items-center space-x-2">
                      <button 
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="w-8 h-8 border rounded flex items-center justify-center"
                      >
                        -
                      </button>
                      <span className="w-12 text-center">{quantity}</span>
                      <button 
                        onClick={() => setQuantity(quantity + 1)}
                        className="w-8 h-8 border rounded flex items-center justify-center"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <button 
                  onClick={() => onContact(produit.fournisseurId)}
                  className="w-full bg-orange-500 text-white py-3 rounded-lg hover:bg-orange-600 flex items-center justify-center space-x-2"
                >
                  <MessageCircle className="h-5 w-5" />
                  <span>Contacter le fournisseur</span>
                </button>
                
                <div className="grid grid-cols-2 gap-2">
                  <button className="border border-gray-300 py-2 rounded-lg hover:bg-gray-50 flex items-center justify-center space-x-1">
                    <Heart className="h-4 w-4" />
                    <span>Favoris</span>
                  </button>
                  <button className="border border-gray-300 py-2 rounded-lg hover:bg-gray-50 flex items-center justify-center space-x-1">
                    <Share2 className="h-4 w-4" />
                    <span>Partager</span>
                  </button>
                </div>
              </div>

              <div className="border-t pt-4 space-y-2">
                <div className="flex items-center space-x-2 text-sm">
                  <Shield className="h-4 w-4 text-green-500" />
                  <span>Protection des achats</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <Truck className="h-4 w-4 text-blue-500" />
                  <span>Livraison rapide</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <MapPin className="h-4 w-4 text-gray-500" />
                  <span>{produit.ville}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Supplier Info */}
          <div className="lg:col-span-1">
            {fournisseur && (
              <div className="bg-white rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4">Informations fournisseur</h3>
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-blue-600 font-semibold">{fournisseur.nom.charAt(0)}</span>
                    </div>
                    <div>
                      <p className="font-medium">{fournisseur.nom}</p>
                      <p className="text-sm text-gray-500">Fournisseur vérifié</p>
                    </div>
                  </div>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Adresse:</span>
                      <span>{fournisseur.adresse}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Téléphone:</span>
                      <span>{fournisseur.telephone}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Membre depuis:</span>
                      <span>{new Date(fournisseur.dateInscription).getFullYear()}</span>
                    </div>
                  </div>
                  
                  <div className="border-t pt-4">
                    <div className="grid grid-cols-3 gap-4 text-center text-sm">
                      <div>
                        <div className="font-semibold text-blue-600">98%</div>
                        <div className="text-gray-500">Réponse</div>
                      </div>
                      <div>
                        <div className="font-semibold text-green-600">24h</div>
                        <div className="text-gray-500">Délai</div>
                      </div>
                      <div>
                        <div className="font-semibold text-orange-600">4.8</div>
                        <div className="text-gray-500">Note</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Product Description */}
        <div className="mt-8 bg-white rounded-lg p-6">
          <h3 className="text-xl font-semibold mb-4">Description du produit</h3>
          <div className="prose max-w-none">
            <p className="text-gray-700 leading-relaxed">{produit.description}</p>
          </div>
        </div>
      </div>
    </div>
  );
};