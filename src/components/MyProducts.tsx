import React, { useState, useEffect } from 'react';
import { Eye, Star, Package, Edit, Trash2, X } from 'lucide-react';
import { Produit } from '../types';
import { apiService } from '../services/api';

interface MyProductsProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MyProducts: React.FC<MyProductsProps> = ({ isOpen, onClose }) => {
  const [products, setProducts] = useState<Produit[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Produit | null>(null);
  const [editForm, setEditForm] = useState({ nom: '', description: '', prix: '', stock: '' });

  useEffect(() => {
    if (isOpen) {
      loadMyProducts();
    }
  }, [isOpen]);

  const loadMyProducts = async () => {
    setLoading(true);
    try {
      const response = await apiService.getMyProducts();
      setProducts(response.data);
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateStock = async (productId: string, newStock: number) => {
    try {
      await apiService.updateStock(productId, newStock);
      setProducts(prev => prev.map(p => p._id === productId ? {...p, stock: newStock} : p));
    } catch (error) {
      console.error('Erreur:', error);
    }
  };

  const handleEdit = (product: Produit) => {
    setEditingProduct(product);
    setEditForm({
      nom: product.nom,
      description: product.description,
      prix: product.prix.toString(),
      stock: product.stock.toString()
    });
  };

  const handleUpdate = async () => {
    if (!editingProduct) return;
    
    try {
      await apiService.updateProduct(editingProduct._id, {
        ...editForm,
        prix: Number(editForm.prix),
        stock: Number(editForm.stock)
      });
      
      setProducts(prev => prev.map(p => 
        p._id === editingProduct._id 
          ? { ...p, ...editForm, prix: Number(editForm.prix), stock: Number(editForm.stock) }
          : p
      ));
      
      setEditingProduct(null);
      alert('Produit mis à jour avec succès!');
    } catch (error) {
      alert('Erreur lors de la mise à jour');
    }
  };

  const handleDelete = async (productId: string) => {
    if (!confirm('Voulez-vous vraiment supprimer ce produit ?')) return;
    
    try {
      await apiService.deleteProduct(productId);
      setProducts(prev => prev.filter(p => p._id !== productId));
      alert('Produit supprimé avec succès!');
    } catch (error) {
      alert('Erreur lors de la suppression');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-end">
      <div className="bg-white w-full max-w-4xl h-full shadow-2xl animate-slide-up overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b bg-gradient-to-r from-green-600 to-green-700 text-white">
          <h2 className="text-xl font-semibold">Mes Produits</h2>
          <button onClick={onClose} className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="text-gray-500">Chargement...</div>
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-12">
              <Package className="h-16 w-16 mx-auto mb-4 text-gray-300" />
              <p className="text-gray-500">Aucun produit publié</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {products.map((product) => {
                const moyenneEtoiles = product.notes.length > 0 
                  ? product.notes.reduce((a, b) => a + b, 0) / product.notes.length 
                  : 0;

                return (
                  <div key={product._id} className="card p-4">
                    <img 
                      src={product.imageUrl} 
                      alt={product.nom}
                      className="w-full h-32 object-cover rounded-lg mb-3"
                    />
                    
                    <h3 className="font-semibold text-lg mb-2">{product.nom}</h3>
                    <p className="text-2xl font-bold text-green-600 mb-3">{product.prix}€</p>
                    
                    <div className="flex items-center justify-between text-sm text-gray-500 mb-3">
                      <span className="flex items-center space-x-1">
                        <Eye className="h-4 w-4" />
                        <span>{product.vues}</span>
                      </span>
                      <span className="flex items-center space-x-1">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span>{moyenneEtoiles.toFixed(1)}</span>
                      </span>
                    </div>

                    <div className="flex items-center space-x-2 mb-3">
                      <Package className="h-4 w-4 text-gray-500" />
                      <input
                        type="number"
                        min="0"
                        value={product.stock}
                        onChange={(e) => updateStock(product._id, Number(e.target.value))}
                        className="w-20 px-2 py-1 border border-gray-300 rounded text-sm"
                      />
                      <span className="text-sm text-gray-500">en stock</span>
                    </div>

                    <div className="flex space-x-2">
                      <button 
                        onClick={() => handleEdit(product)}
                        className="flex-1 flex items-center justify-center space-x-1 px-3 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm"
                      >
                        <Edit className="h-4 w-4" />
                        <span>Modifier</span>
                      </button>
                      <button 
                        onClick={() => handleDelete(product._id)}
                        className="px-3 py-2 text-red-600 hover:bg-red-50 rounded"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        
        {editingProduct && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-60 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h3 className="text-lg font-semibold mb-4">Modifier le produit</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Nom</label>
                  <input
                    type="text"
                    value={editForm.nom}
                    onChange={(e) => setEditForm({...editForm, nom: e.target.value})}
                    className="w-full p-2 border rounded"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Description</label>
                  <textarea
                    value={editForm.description}
                    onChange={(e) => setEditForm({...editForm, description: e.target.value})}
                    className="w-full p-2 border rounded h-20"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Prix (€)</label>
                    <input
                      type="number"
                      value={editForm.prix}
                      onChange={(e) => setEditForm({...editForm, prix: e.target.value})}
                      className="w-full p-2 border rounded"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-1">Stock</label>
                    <input
                      type="number"
                      value={editForm.stock}
                      onChange={(e) => setEditForm({...editForm, stock: e.target.value})}
                      className="w-full p-2 border rounded"
                    />
                  </div>
                </div>
              </div>
              
              <div className="flex space-x-3 mt-6">
                <button
                  onClick={() => setEditingProduct(null)}
                  className="flex-1 px-4 py-2 text-gray-600 border rounded hover:bg-gray-50"
                >
                  Annuler
                </button>
                <button
                  onClick={handleUpdate}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Sauvegarder
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};