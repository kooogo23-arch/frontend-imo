import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Send, Phone, User } from 'lucide-react';
import { apiService } from '../services/api';

interface Message {
  _id: string;
  expediteur: string;
  destinataire: string;
  contenu: string;
  dateEnvoi: Date;
  lu: boolean;
}

interface Conversation {
  _id: string;
  participants: string[];
  produitId?: string;
  dernierMessage?: Message;
  messages: Message[];
}

export const MessagingPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [productInfo, setProductInfo] = useState<any>(null);
  const [currentUserInfo, setCurrentUserInfo] = useState<any>(null);
  const [otherUserInfo, setOtherUserInfo] = useState<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const userId = localStorage.getItem('userId');
  
  const productId = searchParams.get('product');
  const supplierId = searchParams.get('supplier');

  useEffect(() => {
    loadConversations();
    if (productId) {
      loadProductInfo();
    }
    loadUserInfo();
  }, []);

  const loadProductInfo = async () => {
    try {
      const response = await apiService.getProduit(productId!);
      setProductInfo(response.data);
    } catch (error) {
      console.error('Erreur chargement produit:', error);
    }
  };

  const loadUserInfo = async () => {
    try {
      const userType = localStorage.getItem('userType');
      if (userType === 'fournisseur') {
        const response = await apiService.getFournisseur(userId!);
        setCurrentUserInfo(response.data);
      } else {
        const response = await apiService.getClient(userId!);
        setCurrentUserInfo(response.data);
      }
    } catch (error) {
      console.error('Erreur chargement utilisateur:', error);
    }
  };

  const loadOtherUserInfo = async (otherUserId: string) => {
    try {
      // Essayer d'abord comme fournisseur
      try {
        const response = await apiService.getFournisseur(otherUserId);
        setOtherUserInfo({...response.data, type: 'fournisseur'});
      } catch {
        // Si échec, essayer comme client
        const response = await apiService.getClient(otherUserId);
        setOtherUserInfo({...response.data, type: 'client'});
      }
    } catch (error) {
      console.error('Erreur chargement autre utilisateur:', error);
      setOtherUserInfo({nom: 'Utilisateur', type: 'unknown'});
    }
  };

  useEffect(() => {
    if (productId && supplierId && conversations.length > 0) {
      // Trouver ou créer une conversation pour ce produit
      const existingConv = conversations.find(conv => 
        conv.produitId === productId && conv.participants.includes(supplierId)
      );
      
      if (existingConv) {
        setActiveConversation(existingConv);
        loadOtherUserInfo(supplierId);
      } else {
        createNewConversation(supplierId, productId);
        loadOtherUserInfo(supplierId);
      }
    }
  }, [conversations, productId, supplierId]);

  useEffect(() => {
    if (activeConversation) {
      const otherUserId = activeConversation.participants.find(p => p !== userId);
      if (otherUserId) {
        loadOtherUserInfo(otherUserId);
      }
    }
  }, [activeConversation]);

  useEffect(() => {
    scrollToBottom();
  }, [activeConversation?.messages]);

  useEffect(() => {
    // Ignorer l'erreur ResizeObserver
    const handleError = (e: ErrorEvent) => {
      if (e.message.includes('ResizeObserver')) {
        e.preventDefault();
      }
    };
    window.addEventListener('error', handleError);
    return () => window.removeEventListener('error', handleError);
  }, []);

  const loadConversations = async () => {
    try {
      // Mock data pour le développement
      const mockConversations: Conversation[] = [
        {
          _id: '1',
          participants: [userId!, supplierId || 'supplier1'],
          produitId: productId || undefined,
          messages: [
            {
              _id: '1',
              expediteur: userId!,
              destinataire: supplierId || 'supplier1',
              contenu: `Bonjour, je suis intéressé par votre produit`,
              dateEnvoi: new Date(),
              lu: true
            }
          ]
        }
      ];
      setConversations(mockConversations);
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  const createNewConversation = async (supplierId: string, productId?: string) => {
    const newConv: Conversation = {
      _id: Date.now().toString(),
      participants: [userId!, supplierId],
      produitId: productId,
      messages: []
    };
    
    setConversations(prev => [...prev, newConv]);
    setActiveConversation(newConv);
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !activeConversation) return;

    const message: Message = {
      _id: Date.now().toString(),
      expediteur: userId!,
      destinataire: activeConversation.participants.find(p => p !== userId!)!,
      contenu: newMessage,
      dateEnvoi: new Date(),
      lu: false
    };

    setActiveConversation(prev => prev ? {
      ...prev,
      messages: [...prev.messages, message]
    } : null);

    setNewMessage('');
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-black text-white">
      {/* Mobile: Full screen conversation ou liste */}
      <div className="md:hidden">
        {activeConversation ? (
          <div className="flex flex-col h-screen">
            {/* Header mobile */}
            <div className="sticky top-0 z-50 bg-black/95 backdrop-blur-xl border-b border-gray-800 p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <button 
                    onClick={() => setActiveConversation(null)}
                    className="p-2 bg-gray-800 rounded-2xl hover:bg-gray-700 transition-all"
                  >
                    <ArrowLeft className="h-5 w-5" />
                  </button>
                  {otherUserInfo?.photoUrl ? (
                    <img 
                      src={otherUserInfo.photoUrl} 
                      alt={otherUserInfo.nom}
                      className="w-10 h-10 object-cover rounded-2xl"
                    />
                  ) : (
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center">
                      <span className="text-white font-bold text-sm">{otherUserInfo?.nom?.charAt(0) || 'U'}</span>
                    </div>
                  )}
                  <div>
                    <h3 className="font-bold">{otherUserInfo?.nom || 'Utilisateur'}</h3>
                    <p className="text-xs text-green-400">En ligne</p>
                  </div>
                </div>
                <button className="p-3 bg-green-600 rounded-2xl hover:bg-green-700 transition-all shadow-lg">
                  <Phone className="h-4 w-4" />
                </button>
              </div>
              
              {/* Produit concerné */}
              {productInfo && (
                <div 
                  onClick={() => navigate(`/product/${productInfo._id}`)}
                  className="flex items-center space-x-3 p-3 bg-gray-800/50 rounded-xl cursor-pointer hover:bg-gray-700/50 transition-all"
                >
                  <img 
                    src={productInfo.imageUrl} 
                    alt={productInfo.nom}
                    className="w-12 h-12 object-cover rounded-lg"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-white text-sm truncate">{productInfo.nom}</p>
                    <p className="text-xs text-red-400 font-semibold">{productInfo.prix?.toLocaleString('fr-FR')} GNF</p>
                  </div>
                  <div className="text-xs text-gray-400">Voir →</div>
                </div>
              )}
            </div>

            {/* Messages mobile */}
            <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4 pb-20 max-w-4xl mx-auto w-full">
              {activeConversation.messages.map((message) => (
                <div
                  key={message._id}
                  className={`flex ${message.expediteur === userId ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[75%] px-4 py-3 rounded-2xl shadow-lg ${
                      message.expediteur === userId
                        ? 'bg-gradient-to-r from-red-500 to-red-600 text-white rounded-br-md'
                        : 'bg-gradient-to-r from-gray-700 to-gray-800 text-white rounded-bl-md border border-gray-600'
                    }`}
                  >
                    <p className="text-sm leading-relaxed">{message.contenu}</p>
                    <p className="text-xs opacity-70 mt-2">
                      {formatTime(message.dateEnvoi)}
                    </p>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Input mobile fixe */}
            <div className="fixed bottom-0 left-0 right-0 bg-black/95 backdrop-blur-xl border-t border-gray-800 p-4">
              <div className="flex space-x-3">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder="Tapez votre message..."
                  className="flex-1 px-4 py-3 bg-gray-800/80 backdrop-blur-sm border border-gray-700 rounded-2xl text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:bg-gray-800"
                />
                <button
                  onClick={sendMessage}
                  disabled={!newMessage.trim()}
                  className="p-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-2xl hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg"
                >
                  <Send className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-4">
            {/* Header liste mobile */}
            <div className="flex items-center space-x-3 mb-6">
              <button 
                onClick={() => navigate(-1)}
                className="p-2 bg-gray-800 rounded-2xl hover:bg-gray-700 transition-all"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <h2 className="text-xl font-bold">Messages</h2>
            </div>
            
            {/* Liste conversations mobile */}
            <div className="space-y-3">
              {conversations.map((conv) => (
                <button
                  key={conv._id}
                  onClick={() => setActiveConversation(conv)}
                  className="w-full p-4 bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-2xl hover:bg-gray-800/60 transition-all"
                >
                  <div className="flex items-center space-x-4">
                    {otherUserInfo?.photoUrl ? (
                      <img 
                        src={otherUserInfo.photoUrl} 
                        alt={otherUserInfo.nom}
                        className="w-12 h-12 object-cover rounded-2xl"
                      />
                    ) : (
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center">
                        <span className="text-white font-bold text-sm">{otherUserInfo?.nom?.charAt(0) || 'U'}</span>
                      </div>
                    )}
                    <div className="flex-1 text-left">
                      <p className="font-semibold text-white">{otherUserInfo?.nom || 'Utilisateur'}</p>
                      <p className="text-sm text-gray-400 truncate">
                        {conv.messages[conv.messages.length - 1]?.contenu || 'Nouvelle conversation'}
                      </p>
                    </div>
                    <div className="text-xs text-gray-500">
                      12:30
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Desktop: Layout côte à côte */}
      <div className="hidden md:flex h-screen">
        {/* Sidebar desktop */}
        <div className="w-80 lg:w-96 bg-gray-900/50 backdrop-blur-xl border-r border-gray-800 flex flex-col">
          <div className="p-6 border-b border-gray-800">
            <div className="flex items-center space-x-3">
              <button 
                onClick={() => navigate(-1)}
                className="p-2 bg-gray-800 rounded-2xl hover:bg-gray-700 transition-all"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <h2 className="text-xl font-bold">Messages</h2>
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {conversations.map((conv) => (
              <button
                key={conv._id}
                onClick={() => setActiveConversation(conv)}
                className={`w-full p-4 text-left rounded-2xl transition-all border ${
                  activeConversation?._id === conv._id 
                    ? 'bg-blue-600/20 border-blue-500/50' 
                    : 'bg-gray-800/50 border-gray-700 hover:bg-gray-800/70'
                }`}
              >
                <div className="flex items-center space-x-4">
                  {otherUserInfo?.photoUrl ? (
                    <img 
                      src={otherUserInfo.photoUrl} 
                      alt={otherUserInfo.nom}
                      className="w-12 h-12 object-cover rounded-2xl"
                    />
                  ) : (
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center">
                      <span className="text-white font-bold text-sm">{otherUserInfo?.nom?.charAt(0) || 'U'}</span>
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-white truncate">{otherUserInfo?.nom || 'Utilisateur'}</p>
                    <p className="text-sm text-gray-400 truncate">
                      {conv.messages[conv.messages.length - 1]?.contenu || 'Nouvelle conversation'}
                    </p>
                  </div>
                  <div className="text-xs text-gray-500">
                    12:30
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Zone conversation desktop */}
        <div className="flex-1 flex flex-col">
          {activeConversation ? (
            <>
              {/* Header desktop */}
              <div className="p-6 bg-gray-900/50 backdrop-blur-xl border-b border-gray-800">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-4">
                    {otherUserInfo?.photoUrl ? (
                      <img 
                        src={otherUserInfo.photoUrl} 
                        alt={otherUserInfo.nom}
                        className="w-12 h-12 object-cover rounded-2xl"
                      />
                    ) : (
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center">
                        <span className="text-white font-bold text-lg">{otherUserInfo?.nom?.charAt(0) || 'U'}</span>
                      </div>
                    )}
                    <div>
                      <h3 className="text-lg font-bold">{otherUserInfo?.nom || 'Utilisateur'}</h3>
                      <p className="text-sm text-green-400">En ligne</p>
                    </div>
                  </div>
                  <button className="p-3 bg-green-600 rounded-2xl hover:bg-green-700 transition-all shadow-lg">
                    <Phone className="h-5 w-5" />
                  </button>
                </div>
                
                {/* Produit concerné desktop */}
                {productInfo && (
                  <div 
                    onClick={() => navigate(`/product/${productInfo._id}`)}
                    className="flex items-center space-x-4 p-4 bg-gray-800/50 rounded-xl cursor-pointer hover:bg-gray-700/50 transition-all"
                  >
                    <img 
                      src={productInfo.imageUrl} 
                      alt={productInfo.nom}
                      className="w-16 h-16 object-cover rounded-xl"
                    />
                    <div className="flex-1">
                      <p className="font-semibold text-white mb-1">{productInfo.nom}</p>
                      <p className="text-red-400 font-bold">{productInfo.prix?.toLocaleString('fr-FR')} GNF</p>
                      <p className="text-xs text-gray-400 mt-1">📍 {productInfo.ville}</p>
                    </div>
                    <div className="text-sm text-blue-400 font-medium">Voir le produit →</div>
                  </div>
                )}
              </div>

              {/* Messages desktop */}
              <div className="flex-1 overflow-y-auto px-6 py-8 space-y-5 max-w-4xl mx-auto w-full">
                {activeConversation.messages.map((message) => (
                  <div
                    key={message._id}
                    className={`flex ${message.expediteur === userId ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-md lg:max-w-lg px-6 py-4 rounded-2xl shadow-lg ${
                        message.expediteur === userId
                          ? 'bg-gradient-to-r from-red-500 to-red-600 text-white rounded-br-md'
                          : 'bg-gradient-to-r from-gray-700 to-gray-800 text-white rounded-bl-md border border-gray-600'
                      }`}
                    >
                      <p className="leading-relaxed">{message.contenu}</p>
                      <p className="text-xs opacity-70 mt-2">
                        {formatTime(message.dateEnvoi)}
                      </p>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Input desktop */}
              <div className="p-6 bg-gray-900/50 backdrop-blur-xl border-t border-gray-800">
                <div className="flex space-x-4">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                    placeholder="Tapez votre message..."
                    className="flex-1 px-6 py-4 bg-gray-800/80 backdrop-blur-sm border border-gray-700 rounded-2xl text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:bg-gray-800"
                  />
                  <button
                    onClick={sendMessage}
                    disabled={!newMessage.trim()}
                    className="px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-2xl hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg font-semibold"
                  >
                    <Send className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-3xl flex items-center justify-center mx-auto mb-6">
                  <User className="h-10 w-10 text-white" />
                </div>
                <h3 className="text-2xl font-bold mb-3">Sélectionnez une conversation</h3>
                <p className="text-gray-400 text-lg">Choisissez une conversation pour commencer à discuter</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};