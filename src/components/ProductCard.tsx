import React from 'react';
import { Eye, Clock, Star, Mail } from 'lucide-react';
import { Produit } from '../types';

interface ProductCardProps {
  produit: Produit;
  onContact: (fournisseurId: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ produit, onContact }) => {
  const moyenneEtoiles = produit.notes.length > 0 
    ? produit.notes.reduce((a, b) => a + b, 0) / produit.notes.length 
    : 0;

  const joursDepuisPublication = Math.floor(
    (new Date().getTime() - new Date(produit.datePublication).getTime()) / (1000 * 3600 * 24)
  );

  const estNouveau = joursDepuisPublication <= 7;
  const estDisponible = produit.stock > 0;

  return (
    <div className="card p-6 animate-fade-in">
      <div className="relative">
        <img 
          src={produit.imageUrl} 
          alt={produit.nom}
          className="w-full h-48 object-cover rounded-md"
        />
        {estNouveau && (
          <span className="absolute top-3 right-3 badge badge-success animate-bounce-in">
            🆕 Nouveau
          </span>
        )}
        {!estNouveau && (
          <span className="absolute top-3 right-3 badge badge-warning">
            Ancien
          </span>
        )}
      </div>

      <div className="mt-4">
        <div className="flex justify-between items-start">
          <h3 className="font-semibold text-lg">{produit.nom}</h3>
          <span className={`w-3 h-3 rounded-full ${estDisponible ? 'bg-green-500' : 'bg-red-500'}`}></span>
        </div>
        
        <p className="text-gray-600 text-sm mt-1">{produit.ville}</p>
        <p className="text-xl font-bold text-blue-600 mt-2">{produit.prix}€</p>
        
        <div className="flex items-center justify-between mt-3">
          <div className="flex items-center space-x-4 text-sm text-gray-500">
            <span className="flex items-center space-x-1">
              <Eye className="h-4 w-4" />
              <span>{produit.vues}</span>
            </span>
            <span className="flex items-center space-x-1">
              <Clock className="h-4 w-4" />
              <span>{joursDepuisPublication}j</span>
            </span>
            <span className="flex items-center space-x-1">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              <span>{moyenneEtoiles.toFixed(1)}</span>
            </span>
          </div>
          
          <div className="text-sm text-gray-600 font-medium">
            {produit.ville}
          </div>
        </div>
      </div>
    </div>
  );
};