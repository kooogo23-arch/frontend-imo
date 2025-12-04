import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface FavoritesContextType {
  favorites: string[];
  cart: CartItem[];
  addToFavorites: (productId: string) => void;
  removeFromFavorites: (productId: string) => void;
  isFavorite: (productId: string) => boolean;
  addToCart: (productId: string, quantity?: number, productName?: string) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  cartTotal: number;
  showToast: boolean;
  toastProductName: string;
  hideToast: () => void;
}

interface CartItem {
  productId: string;
  quantity: number;
  addedAt: Date;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

export const useFavorites = () => {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites must be used within FavoritesProvider');
  }
  return context;
};

interface FavoritesProviderProps {
  children: ReactNode;
}

export const FavoritesProvider: React.FC<FavoritesProviderProps> = ({ children }) => {
  const [favorites, setFavorites] = useState<string[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showToast, setShowToast] = useState(false);
  const [toastProductName, setToastProductName] = useState('');

  useEffect(() => {
    const savedFavorites = localStorage.getItem('favorites');
    const savedCart = localStorage.getItem('cart');
    
    if (savedFavorites) {
      setFavorites(JSON.parse(savedFavorites));
    }
    
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
  }, []);

  const addToFavorites = (productId: string) => {
    const newFavorites = [...favorites, productId];
    setFavorites(newFavorites);
    localStorage.setItem('favorites', JSON.stringify(newFavorites));
  };

  const removeFromFavorites = (productId: string) => {
    const newFavorites = favorites.filter(id => id !== productId);
    setFavorites(newFavorites);
    localStorage.setItem('favorites', JSON.stringify(newFavorites));
  };

  const isFavorite = (productId: string) => {
    return favorites.includes(productId);
  };

  const addToCart = (productId: string, quantity = 1, productName = 'Produit') => {
    const existingItem = cart.find(item => item.productId === productId);
    
    if (existingItem) {
      updateCartQuantity(productId, existingItem.quantity + quantity);
    } else {
      const newCart = [...cart, { productId, quantity, addedAt: new Date() }];
      setCart(newCart);
      localStorage.setItem('cart', JSON.stringify(newCart));
    }
    
    setToastProductName(productName);
    setShowToast(true);
  };

  const removeFromCart = (productId: string) => {
    const newCart = cart.filter(item => item.productId !== productId);
    setCart(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    
    const newCart = cart.map(item =>
      item.productId === productId ? { ...item, quantity } : item
    );
    setCart(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
  };

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem('cart');
  };

  const cartTotal = cart.reduce((total, item) => total + item.quantity, 0);
  
  const hideToast = () => {
    setShowToast(false);
  };

  return (
    <FavoritesContext.Provider value={{
      favorites,
      cart,
      addToFavorites,
      removeFromFavorites,
      isFavorite,
      addToCart,
      removeFromCart,
      updateCartQuantity,
      clearCart,
      cartTotal,
      showToast,
      toastProductName,
      hideToast
    }}>
      {children}
    </FavoritesContext.Provider>
  );
};