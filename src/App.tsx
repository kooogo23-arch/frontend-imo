import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { UnifiedHomePage } from './pages/UnifiedHomePage';
import { UnifiedProductDetailPage } from './pages/UnifiedProductDetailPage';
import { MessagingPage } from './pages/MessagingPage';
import { UnifiedNotificationPage } from './pages/UnifiedNotificationPage';
import { UnifiedProfilePage } from './pages/UnifiedProfilePage';
import { AddProductPage } from './pages/AddProductPage';
import { MyProductsPage } from './pages/MyProductsPage';
import { EditProductPage } from './pages/EditProductPage';
import { CartPage } from './pages/CartPage';
import { OrderPage } from './pages/OrderPage';
import MarketStatistics from './pages/MarketStatistics';
import { NotificationProvider } from './context/NotificationContext';
import { FavoritesProvider, useFavorites } from './context/FavoritesContext';
import { ToastNotification } from './components/ToastNotification';
import { CartToast } from './components/CartToast';
import { AuthService } from './services/auth';
import './index.css';

const CartToastWrapper: React.FC = () => {
  const { showToast, toastProductName, hideToast } = useFavorites();
  return (
    <CartToast 
      show={showToast} 
      productName={toastProductName} 
      onClose={hideToast} 
    />
  );
};

function App() {
  return (
    <NotificationProvider>
      <FavoritesProvider>
        <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/" element={<UnifiedHomePage />} />
          <Route path="/product/:id" element={<UnifiedProductDetailPage />} />
          <Route path="/messaging" element={<MessagingPage />} />
          <Route path="/notifications" element={<UnifiedNotificationPage />} />
          <Route path="/profile" element={<UnifiedProfilePage />} />
          <Route path="/add-product" element={<AddProductPage />} />
          <Route path="/my-products" element={<MyProductsPage />} />
          <Route path="/edit-product/:id" element={<EditProductPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/order" element={<OrderPage />} />
          <Route path="/market" element={<MarketStatistics />} />
        </Routes>
          <ToastNotification />
          <CartToastWrapper />
        </Router>
      </FavoritesProvider>
    </NotificationProvider>
  );
}

export default App;