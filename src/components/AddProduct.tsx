import React, { useState } from 'react';
import { X, Upload, Package } from 'lucide-react';
import { apiService } from '../services/api';
import { PremiumAddProduct } from './PremiumAddProduct';

interface AddProductProps {
  isOpen: boolean;
  onClose: () => void;
  onProductAdded: () => void;
}

export const AddProduct: React.FC<AddProductProps> = ({ isOpen, onClose, onProductAdded }) => {
  const [usePremiumUI, setUsePremiumUI] = useState(true);
  const [formData, setFormData] = useState({
    nom: '',
    description: '',
    prix: '',
    ville: '',
    categorie: '',
    stock: '',
    imageUrl: '',
    images: [] as string[],
    videos: [] as string[]
  });
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const response = await apiService.uploadImage(file);
      setFormData({...formData, imageUrl: response.data.imageUrl});
    } catch (error) {
      alert('Erreur lors de l\'upload de l\'image');
    } finally {
      setUploading(false);
    }
  };

  const handleMultipleImagesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    if (formData.images.length + files.length > 10) {
      alert('Maximum 10 images autorisées');
      return;
    }

    setUploading(true);
    try {
      const response = await apiService.uploadImages(files);
      setFormData(prev => ({...prev, images: [...prev.images, ...response.data.imageUrls]}));
      e.target.value = '';
    } catch (error) {
      alert('Erreur lors de l\'upload des images');
    } finally {
      setUploading(false);
    }
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploading(true);
    try {
      for (const file of files) {
        const response = await apiService.uploadVideo(file);
        setFormData(prev => ({...prev, videos: [...prev.videos, response.data.videoUrl]}));
      }
      e.target.value = '';
    } catch (error) {
      alert('Erreur lors de l\'upload des vidéos');
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({...prev, images: prev.images.filter((_, i) => i !== index)}));
  };

  const removeVideo = (index: number) => {
    setFormData(prev => ({...prev, videos: prev.videos.filter((_, i) => i !== index)}));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await apiService.addProduct({
        ...formData,
        prix: Number(formData.prix),
        stock: Number(formData.stock)
      });
      alert('Produit ajouté avec succès!');
      onProductAdded();
      onClose();
      setFormData({
        nom: '',
        description: '',
        prix: '',
        ville: '',
        categorie: '',
        stock: '',
        imageUrl: '',
        images: [],
        videos: []
      });
    } catch (error) {
      alert('Erreur lors de l\'ajout du produit');
    } finally {
      setLoading(false);
    }
  };

  const handlePremiumSubmit = async (data: any) => {
    await apiService.addProduct({
      ...data,
      prix: Number(data.prix),
      stock: Number(data.stock),
      ville: 'Conakry' // Default city
    });
    onProductAdded();
  };

  if (!isOpen) return null;

  if (usePremiumUI) {
    return (
      <PremiumAddProduct
        onClose={onClose}
        onSubmit={handlePremiumSubmit}
      />
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-slide-up">
        <div className="flex items-center justify-between p-6 border-b bg-gradient-to-r from-green-600 to-green-700 text-white">
          <div className="flex items-center space-x-3">
            <Package className="h-6 w-6" />
            <h2 className="text-xl font-semibold">Ajouter un produit</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nom du produit *
              </label>
              <input
                type="text"
                required
                value={formData.nom}
                onChange={(e) => setFormData({...formData, nom: e.target.value})}
                className="input-field"
                placeholder="Ex: Ciment Portland"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Prix (€) *
              </label>
              <input
                type="number"
                required
                min="0"
                step="0.01"
                value={formData.prix}
                onChange={(e) => setFormData({...formData, prix: e.target.value})}
                className="input-field"
                placeholder="0.00"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description *
            </label>
            <textarea
              required
              rows={4}
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              className="input-field resize-none"
              placeholder="Décrivez votre produit..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ville *
              </label>
              <input
                type="text"
                required
                value={formData.ville}
                onChange={(e) => setFormData({...formData, ville: e.target.value})}
                className="input-field"
                placeholder="Ex: Paris"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Catégorie *
              </label>
              <select
                required
                value={formData.categorie}
                onChange={(e) => setFormData({...formData, categorie: e.target.value})}
                className="input-field"
              >
                <option value="">Sélectionner une catégorie</option>
                <option value="ciment">Ciment & Béton</option>
                <option value="brique">Briques & Blocs</option>
                <option value="acier">Acier & Métal</option>
                <option value="bois">Bois & Charpente</option>
                <option value="isolation">Isolation</option>
                <option value="plomberie">Plomberie</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Stock *
              </label>
              <input
                type="number"
                required
                min="0"
                value={formData.stock}
                onChange={(e) => setFormData({...formData, stock: e.target.value})}
                className="input-field"
                placeholder="0"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Image principale *
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="input-field"
              disabled={uploading}
            />
            {formData.imageUrl && (
              <img src={formData.imageUrl} alt="Aperçu" className="w-32 h-32 object-cover rounded-lg mt-2" />
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Images supplémentaires (max 10)
            </label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleMultipleImagesUpload}
              className="input-field"
              disabled={uploading || formData.images.length >= 10}
            />
            {formData.images.length > 0 && (
              <div className="grid grid-cols-4 gap-2 mt-2">
                {formData.images.map((img, index) => (
                  <div key={index} className="relative">
                    <img src={img} alt={`Image ${index + 1}`} className="w-20 h-20 object-cover rounded" />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 text-xs"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Vidéos (optionnel)
            </label>
            <input
              type="file"
              accept="video/*"
              multiple
              onChange={handleVideoUpload}
              className="input-field"
              disabled={uploading}
            />
            {formData.videos.length > 0 && (
              <div className="space-y-2 mt-2">
                {formData.videos.map((video, index) => (
                  <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                    <span className="text-sm">Vidéo {index + 1}</span>
                    <button
                      type="button"
                      onClick={() => removeVideo(index)}
                      className="text-red-500 text-sm"
                    >
                      Supprimer
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end space-x-4 pt-6 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading || uploading || !formData.imageUrl}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Ajout...' : uploading ? 'Upload...' : 'Ajouter le produit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};