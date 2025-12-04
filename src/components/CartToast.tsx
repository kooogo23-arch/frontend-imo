import React, { useState, useEffect } from 'react';
import { CheckCircle, ShoppingCart } from 'lucide-react';

interface CartToastProps {
  show: boolean;
  productName: string;
  onClose: () => void;
}

export const CartToast: React.FC<CartToastProps> = ({ show, productName, onClose }) => {
  useEffect(() => {
    if (show) {
      const timer = setTimeout(() => {
        onClose();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [show, onClose]);

  if (!show) return null;

  return (
    <div className="fixed top-4 right-4 z-50 animate-slide-in">
      <div className="bg-green-600 text-white px-6 py-4 rounded-xl shadow-lg flex items-center space-x-3 max-w-sm">
        <CheckCircle className="h-5 w-5 flex-shrink-0" />
        <div className="flex-1">
          <p className="font-medium text-sm">Ajouté au panier</p>
          <p className="text-xs opacity-90 truncate">{productName}</p>
        </div>
        <ShoppingCart className="h-4 w-4 flex-shrink-0" />
      </div>
    </div>
  );
};