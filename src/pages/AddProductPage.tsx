import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Upload, X, Camera, MapPin, DollarSign, Package, FileText, Save } from 'lucide-react';
import { apiService } from '../services/api';
import { SoftAlert } from '../components/SoftAlert';

export const AddProductPage: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState<File[]>([]);
  const [videos, setVideos] = useState<File[]>([]);
  const [alert, setAlert] = useState<{show: boolean, type: 'success' | 'error', message: string}>({show: false, type: 'success', message: ''});
  const [formData, setFormData] = useState({
    nom: '',
    description: '',
    prix: '',
    ville: '',
    categorie: 'Brique',
    stock: ''
  });

  // Vérifier si l'utilisateur est un fournisseur
  React.useEffect(() => {
    const userType = localStorage.getItem('userType');
    if (userType !== 'fournisseur') {
      setAlert({show: true, type: 'error', message: 'Seuls les fournisseurs peuvent ajouter des produits'});
      setTimeout(() => navigate('/'), 2000);
    }
  }, [navigate]);

  const categories = ['Brique', 'Acier', 'Béton', 'Fer', 'Ciment', 'Finition'];
  const villes = ['Conakry', 'Kindia', 'Labé', 'Kankan', 'Boké', 'Faranah'];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (images.length + files.length <= 5) {
      setImages([...images, ...files]);
    }
  };

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (videos.length + files.length <= 2) {
      setVideos([...videos, ...files]);
    }
  };

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const removeVideo = (index: number) => {
    setVideos(videos.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nom || !formData.prix || !formData.ville || (images.length === 0 && videos.length === 0)) {
      setAlert({show: true, type: 'error', message: 'Veuillez remplir tous les champs obligatoires et ajouter au moins une image ou vidéo'});
      return;
    }

    setLoading(true);
    try {
      // Upload images
      let imageUrls: string[] = [];
      if (images.length > 0) {
        const uploadPromises = images.map(async (image) => {
          const response = await apiService.uploadImage(image);
          return response.data.url;
        });
        imageUrls = await Promise.all(uploadPromises);
      }

      // Upload videos
      let videoUrls: string[] = [];
      if (videos.length > 0) {
        const uploadPromises = videos.map(async (video) => {
          const response = await apiService.uploadVideo(video);
          return response.data.videoUrl || response.data.url;
        });
        videoUrls = await Promise.all(uploadPromises);
      }

      // Create product
      const productData = {
        ...formData,
        prix: parseFloat(formData.prix),
        stock: parseInt(formData.stock) || 1,
        imageUrl: imageUrls[0] || 'https://via.placeholder.com/400x300?text=Produit',
        images: imageUrls.slice(1),
        videos: videoUrls
      };

      await apiService.addProduct(productData);
      setAlert({show: true, type: 'success', message: 'Produit ajouté avec succès!'});
      setTimeout(() => navigate('/'), 1500);
    } catch (error: any) {
      console.error('Erreur:', error);
      if (error.response?.status === 401) {
        setAlert({show: true, type: 'error', message: 'Session expirée. Veuillez vous reconnecter.'});
        localStorage.removeItem('token');
        localStorage.removeItem('userId');
        localStorage.removeItem('userType');
        setTimeout(() => navigate('/login'), 2000);
      } else if (error.response?.status === 500) {
        setAlert({show: true, type: 'error', message: 'Erreur serveur. Vérifiez que vous êtes bien connecté et réessayez.'});
      } else {
        setAlert({show: true, type: 'error', message: 'Erreur lors de l\'ajout du produit: ' + (error.response?.data?.message || error.message)});
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-black/95 backdrop-blur-xl border-b border-gray-900">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <button 
                onClick={() => navigate(-1)}
                className="p-2 bg-gray-900/80 rounded-2xl hover:bg-gray-800 transition-all"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-lg font-bold">Ajouter un Produit</h1>
                <p className="text-sm text-gray-400">Vendez vos matériaux</p>
              </div>
            </div>
            
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="flex items-center space-x-2 px-4 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 rounded-2xl transition-all shadow-lg shadow-red-500/25"
            >
              <Save className="h-4 w-4" />
              <span className="hidden sm:inline">{loading ? 'Ajout...' : 'Publier'}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6 pb-24">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Images Upload */}
          <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-2xl p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
              <Camera className="h-5 w-5 text-red-500" />
              <span>Photos du produit</span>
              <span className="text-sm text-gray-400">(max 5)</span>
            </h3>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
              {images.map((image, index) => (
                <div key={index} className="relative group">
                  <img
                    src={URL.createObjectURL(image)}
                    alt={`Preview ${index + 1}`}
                    className="w-full h-32 object-cover rounded-xl"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute top-2 right-2 p-1 bg-red-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
              
              {images.length < 5 && (
                <label className="flex flex-col items-center justify-center h-32 border-2 border-dashed border-gray-700 rounded-xl cursor-pointer hover:border-red-500 transition-colors">
                  <Upload className="h-8 w-8 text-gray-500 mb-2" />
                  <span className="text-sm text-gray-500">Ajouter photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          {/* Videos Upload */}
          <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-2xl p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
              <Camera className="h-5 w-5 text-red-500" />
              <span>Vidéos du produit</span>
              <span className="text-sm text-gray-400">(max 2)</span>
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              {videos.map((video, index) => (
                <div key={index} className="relative group">
                  <video
                    src={URL.createObjectURL(video)}
                    className="w-full h-32 object-cover rounded-xl"
                    controls
                  />
                  <button
                    type="button"
                    onClick={() => removeVideo(index)}
                    className="absolute top-2 right-2 p-1 bg-red-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
              
              {videos.length < 2 && (
                <label className="flex flex-col items-center justify-center h-32 border-2 border-dashed border-gray-700 rounded-xl cursor-pointer hover:border-red-500 transition-colors">
                  <Upload className="h-8 w-8 text-gray-500 mb-2" />
                  <span className="text-sm text-gray-500">Ajouter vidéo</span>
                  <input
                    type="file"
                    accept="video/*"
                    multiple
                    onChange={handleVideoUpload}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          {/* Product Details */}
          <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-2xl p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
              <Package className="h-5 w-5 text-red-500" />
              <span>Détails du produit</span>
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Nom du produit *
                </label>
                <input
                  type="text"
                  required
                  value={formData.nom}
                  onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-red-500 transition-colors"
                  placeholder="Ex: Ciment Portland 50kg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Catégorie *
                </label>
                <select
                  required
                  value={formData.categorie}
                  onChange={(e) => setFormData({ ...formData, categorie: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-red-500 transition-colors"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Prix (GNF) *
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-500" />
                  <input
                    type="number"
                    required
                    value={formData.prix}
                    onChange={(e) => setFormData({ ...formData, prix: e.target.value })}
                    className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-red-500 transition-colors"
                    placeholder="125000"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Ville *
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-500" />
                  <select
                    required
                    value={formData.ville}
                    onChange={(e) => setFormData({ ...formData, ville: e.target.value })}
                    className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-red-500 transition-colors appearance-none"
                  >
                    <option value="">Sélectionner une ville</option>
                    {villes.map((ville) => (
                      <option key={ville} value={ville}>{ville}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Stock disponible
                </label>
                <input
                  type="number"
                  value={formData.stock}
                  onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-red-500 transition-colors"
                  placeholder="1"
                  min="1"
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-400 mb-2">
                Description
              </label>
              <div className="relative">
                <FileText className="absolute left-3 top-3 h-5 w-5 text-gray-500" />
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={4}
                  className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-red-500 transition-colors resize-none"
                  placeholder="Décrivez votre produit, ses caractéristiques, son état..."
                />
              </div>
            </div>
          </div>

          {/* Submit Button Mobile */}
          <div className="md:hidden">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-bold rounded-2xl transition-all shadow-lg shadow-red-500/25"
            >
              {loading ? 'Publication en cours...' : 'Publier le produit'}
            </button>
          </div>
        </form>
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