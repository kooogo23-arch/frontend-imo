import React, { useState } from 'react';
import { X, Upload, Plus, Tag, Package, DollarSign, Image, Video, Truck, Eye, Save, AlertCircle, Check } from 'lucide-react';

interface PremiumAddProductProps {
  onClose: () => void;
  onSubmit: (data: any) => void;
}

export const PremiumAddProduct: React.FC<PremiumAddProductProps> = ({ onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    nom: '',
    categorie: '',
    sku: '',
    prix: '',
    remise: '',
    description: '',
    stock: '',
    poids: '',
    dimensions: '',
    statut: 'actif',
    tags: [] as string[],
    featured: false,
    images: [] as File[],
    video: ''
  });
  
  const [errors, setErrors] = useState<any>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const categories = ['Ciment', 'Fer', 'Bois', 'Carrelage', 'Peinture', 'Plomberie', 'Électricité'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Vérification authentification
    const token = localStorage.getItem('token');
    if (!token) {
      alert('Vous devez être connecté pour ajouter un produit');
      setIsSubmitting(false);
      return;
    }
    
    // Validation
    const newErrors: any = {};
    if (!formData.nom) newErrors.nom = 'Nom requis';
    if (!formData.prix) newErrors.prix = 'Prix requis';
    if (!formData.categorie) newErrors.categorie = 'Catégorie requise';
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setIsSubmitting(false);
      return;
    }

    try {
      await onSubmit(formData);
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        onClose();
      }, 2000);
    } catch (error: any) {
      if (error.response?.status === 401) {
        alert('Session expirée. Veuillez vous reconnecter.');
      } else {
        alert('Erreur lors de l\'ajout du produit');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setFormData(prev => ({ ...prev, images: [...prev.images, ...files].slice(0, 5) }));
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-gray-900/95 to-black/95 backdrop-blur-xl border border-gray-800/50 rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-800/50">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center">
              <Plus className="h-5 w-5 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-white">Ajouter un Produit</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-800/50 rounded-xl transition-all">
            <X className="h-6 w-6 text-gray-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto max-h-[calc(90vh-140px)]">
          <div className="p-6 space-y-8">
            
            {/* Basic Info */}
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-white flex items-center space-x-2">
                <Package className="h-5 w-5 text-blue-400" />
                <span>Informations de base</span>
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-300 mb-2">Nom du produit *</label>
                  <input
                    type="text"
                    value={formData.nom}
                    onChange={(e) => setFormData(prev => ({ ...prev, nom: e.target.value }))}
                    className={`w-full px-4 py-3 bg-gray-800/50 border ${errors.nom ? 'border-red-500' : 'border-gray-700/50'} rounded-2xl text-white placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all`}
                    placeholder="Ex: Ciment Portland 50kg"
                    autoFocus
                  />
                  {errors.nom && <p className="text-red-400 text-sm mt-1 flex items-center space-x-1"><AlertCircle className="h-4 w-4" /><span>{errors.nom}</span></p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Catégorie *</label>
                  <select
                    value={formData.categorie}
                    onChange={(e) => setFormData(prev => ({ ...prev, categorie: e.target.value }))}
                    className={`w-full px-4 py-3 bg-gray-800/50 border ${errors.categorie ? 'border-red-500' : 'border-gray-700/50'} rounded-2xl text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all`}
                  >
                    <option value="">Sélectionner...</option>
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                  {errors.categorie && <p className="text-red-400 text-sm mt-1 flex items-center space-x-1"><AlertCircle className="h-4 w-4" /><span>{errors.categorie}</span></p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">SKU / Code</label>
                  <input
                    type="text"
                    value={formData.sku}
                    onChange={(e) => setFormData(prev => ({ ...prev, sku: e.target.value }))}
                    className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700/50 rounded-2xl text-white placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                    placeholder="CIM-PORT-50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Prix (GNF) *</label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="number"
                      value={formData.prix}
                      onChange={(e) => setFormData(prev => ({ ...prev, prix: e.target.value }))}
                      className={`w-full pl-12 pr-4 py-3 bg-gray-800/50 border ${errors.prix ? 'border-red-500' : 'border-gray-700/50'} rounded-2xl text-white placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all`}
                      placeholder="150000"
                    />
                  </div>
                  {errors.prix && <p className="text-red-400 text-sm mt-1 flex items-center space-x-1"><AlertCircle className="h-4 w-4" /><span>{errors.prix}</span></p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Remise (%)</label>
                  <input
                    type="number"
                    value={formData.remise}
                    onChange={(e) => setFormData(prev => ({ ...prev, remise: e.target.value }))}
                    className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700/50 rounded-2xl text-white placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                    placeholder="10"
                    max="100"
                  />
                </div>
              </div>
            </div>

            {/* Description & Media */}
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-white flex items-center space-x-2">
                <Image className="h-5 w-5 text-purple-400" />
                <span>Description & Médias</span>
              </h3>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  rows={4}
                  className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700/50 rounded-2xl text-white placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all resize-none"
                  placeholder="Décrivez votre produit en détail..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Images (max 5)</label>
                <div className="border-2 border-dashed border-gray-700/50 rounded-2xl p-6 text-center hover:border-blue-500/50 transition-all">
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                    id="image-upload"
                  />
                  <label htmlFor="image-upload" className="cursor-pointer">
                    <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-400">Glissez vos images ici ou cliquez pour sélectionner</p>
                  </label>
                  {formData.images.length > 0 && (
                    <div className="mt-4 grid grid-cols-5 gap-2">
                      {formData.images.map((img: any, idx) => (
                        <div key={idx} className="aspect-square bg-gray-800 rounded-lg flex items-center justify-center">
                          <Image className="h-6 w-6 text-gray-400" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Inventory */}
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-white flex items-center space-x-2">
                <Truck className="h-5 w-5 text-green-400" />
                <span>Inventaire & Livraison</span>
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Stock</label>
                  <input
                    type="number"
                    value={formData.stock}
                    onChange={(e) => setFormData(prev => ({ ...prev, stock: e.target.value }))}
                    className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700/50 rounded-2xl text-white placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                    placeholder="100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Poids (kg)</label>
                  <input
                    type="number"
                    value={formData.poids}
                    onChange={(e) => setFormData(prev => ({ ...prev, poids: e.target.value }))}
                    className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700/50 rounded-2xl text-white placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                    placeholder="50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Dimensions</label>
                  <input
                    type="text"
                    value={formData.dimensions}
                    onChange={(e) => setFormData(prev => ({ ...prev, dimensions: e.target.value }))}
                    className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700/50 rounded-2xl text-white placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                    placeholder="40x20x10 cm"
                  />
                </div>
              </div>
            </div>

            {/* Status & Visibility */}
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-white flex items-center space-x-2">
                <Eye className="h-5 w-5 text-yellow-400" />
                <span>Visibilité & Statut</span>
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Statut</label>
                  <select
                    value={formData.statut}
                    onChange={(e) => setFormData(prev => ({ ...prev, statut: e.target.value }))}
                    className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700/50 rounded-2xl text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                  >
                    <option value="actif">Actif</option>
                    <option value="brouillon">Brouillon</option>
                    <option value="archive">Archivé</option>
                  </select>
                </div>
                
                <div className="flex items-center space-x-4 pt-8">
                  <label className="flex items-center space-x-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.featured}
                      onChange={(e) => setFormData(prev => ({ ...prev, featured: e.target.checked }))}
                      className="w-5 h-5 rounded bg-gray-800 border-gray-600 text-blue-500 focus:ring-blue-500/20"
                    />
                    <span className="text-gray-300">Produit vedette</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="sticky bottom-0 bg-gradient-to-t from-gray-900 to-transparent p-6 border-t border-gray-800/50">
            <div className="flex flex-col md:flex-row space-y-3 md:space-y-0 md:space-x-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-6 py-3 bg-gray-800/50 hover:bg-gray-700/50 text-gray-300 rounded-2xl transition-all border border-gray-700/50"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white rounded-2xl transition-all shadow-lg hover:shadow-blue-500/25 disabled:opacity-50 flex items-center justify-center space-x-2"
              >
                {isSubmitting ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : showSuccess ? (
                  <Check className="h-5 w-5" />
                ) : (
                  <Save className="h-5 w-5" />
                )}
                <span>{isSubmitting ? 'Ajout...' : showSuccess ? 'Ajouté!' : 'Ajouter le produit'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};