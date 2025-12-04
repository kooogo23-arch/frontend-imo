import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Search, Send, Paperclip, Smile, MoreVertical, Phone, Video, Menu, X } from 'lucide-react';
import { apiService } from '../services/api';

interface Contact {
  _id: string;
  nom: string;
  photoProfile?: string;
  dernierMessage?: {
    contenu: string;
    dateEnvoi: string;
    lu: boolean;
  };
  enLigne?: boolean;
}

interface Message {
  _id: string;
  contenu: string;
  dateEnvoi: string;
  expediteurId: string;
  lu: boolean;
}

export const UnifiedMessagingPage: React.FC = () => {
  const navigate = useNavigate();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [isMobileContactsOpen, setIsMobileContactsOpen] = useState(false);
  
  // Get contact ID from URL params
  const urlParams = new URLSearchParams(window.location.search);
  const contactIdFromUrl = urlParams.get('contact');

  useEffect(() => {
    loadContacts();
  }, []);
  
  useEffect(() => {
    if (contactIdFromUrl && contacts.length > 0) {
      const contact = contacts.find(c => c._id === contactIdFromUrl);
      if (contact) {
        setSelectedContact(contact);
        setIsMobileContactsOpen(false);
      } else {
        // Create new contact if not in conversations
        createNewContact(contactIdFromUrl);
      }
    }
  }, [contactIdFromUrl, contacts]);

  useEffect(() => {
    if (selectedContact) {
      loadMessages(selectedContact._id);
    }
  }, [selectedContact]);

  const createNewContact = async (contactId: string) => {
    try {
      const userType = localStorage.getItem('userType');
      const endpoint = userType === 'fournisseur' ? 'clients' : 'fournisseurs';
      const response = await apiService.getClient ? 
        await apiService.getClient(contactId) : 
        await apiService.getFournisseur(contactId);
      
      const newContact = {
        _id: contactId,
        nom: response.data.nom,
        photoProfile: response.data.photoProfile,
        dernierMessage: undefined,
        enLigne: false
      };
      
      setContacts(prev => [newContact, ...prev]);
      setSelectedContact(newContact);
    } catch (error) {
      console.error('Erreur création contact:', error);
    }
  };

  const loadContacts = async () => {
    try {
      const response = await apiService.getConversations();
      const conversations = response.data || [];
      const formattedContacts = conversations.map((conv: any) => ({
        _id: conv.contactId,
        nom: conv.contactName,
        photoProfile: conv.participant?.photoProfile,
        dernierMessage: conv.lastMessage,
        enLigne: false
      }));
      setContacts(formattedContacts);
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async (contactId: string) => {
    try {
      const response = await apiService.getConversationMessages(contactId);
      setMessages(response.data || []);
    } catch (error) {
      console.error('Erreur:', error);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedContact) return;

    try {
      await apiService.sendConversationMessage(selectedContact._id, newMessage);
      setNewMessage('');
      await loadMessages(selectedContact._id);
      await loadContacts();
    } catch (error) {
      console.error('Erreur envoi message:', error);
      alert('Erreur lors de l\'envoi du message');
    }
  };

  const filteredContacts = contacts.filter(contact =>
    contact.nom.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 3600);

    if (diffInHours < 24) {
      return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    } else {
      return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
    }
  };

  return (
    <div className="h-screen bg-gradient-to-b from-gray-900 to-black text-white flex flex-col">
      {/* Header */}
      <div className="bg-black/90 backdrop-blur-lg border-b border-gray-800 px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <button 
              onClick={() => navigate(-1)}
              className="p-2 bg-gray-800 rounded-full hover:bg-gray-700 transition-all"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-lg font-semibold">Messages</h1>
              {selectedContact && (
                <p className="text-sm text-gray-400 md:hidden">{selectedContact.nom}</p>
              )}
            </div>
          </div>

          {/* Mobile contacts toggle */}
          <button 
            onClick={() => setIsMobileContactsOpen(!isMobileContactsOpen)}
            className="md:hidden p-2 bg-gray-800 rounded-full hover:bg-gray-700 transition-all"
          >
            {isMobileContactsOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          {/* Desktop actions */}
          {selectedContact && (
            <div className="hidden md:flex items-center space-x-3">
              <button className="p-2 bg-gray-800 rounded-full hover:bg-gray-700 transition-all">
                <Phone className="h-5 w-5" />
              </button>
              <button className="p-2 bg-gray-800 rounded-full hover:bg-gray-700 transition-all">
                <Video className="h-5 w-5" />
              </button>
              <button className="p-2 bg-gray-800 rounded-full hover:bg-gray-700 transition-all">
                <MoreVertical className="h-5 w-5" />
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Contacts Sidebar */}
        <div className={`${
          isMobileContactsOpen ? 'block' : 'hidden'
        } md:block w-full md:w-80 bg-gray-900/50 border-r border-gray-800 flex flex-col`}>
          {/* Search */}
          <div className="p-4 border-b border-gray-800">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Contacts List */}
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : (
              <div className="space-y-1 p-2">
                {filteredContacts.map((contact) => (
                  <button
                    key={contact._id}
                    onClick={() => {
                      setSelectedContact(contact);
                      setIsMobileContactsOpen(false);
                    }}
                    className={`w-full p-4 rounded-xl text-left transition-all ${
                      selectedContact?._id === contact._id
                        ? 'bg-blue-500/20 border border-blue-500/50'
                        : 'hover:bg-gray-800/50'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="relative">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full overflow-hidden">
                          {contact.photoProfile ? (
                            <img 
                              src={contact.photoProfile} 
                              alt={contact.nom}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <span className="text-white font-semibold text-lg">
                                {contact.nom.charAt(0)}
                              </span>
                            </div>
                          )}
                        </div>
                        {contact.enLigne && (
                          <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 border-2 border-gray-900 rounded-full"></div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h3 className="font-medium text-white truncate">{contact.nom}</h3>
                          {contact.dernierMessage && (
                            <span className="text-xs text-gray-400">
                              {formatTime(contact.dernierMessage.dateEnvoi)}
                            </span>
                          )}
                        </div>
                        {contact.dernierMessage && (
                          <p className="text-sm text-gray-400 truncate mt-1">
                            {contact.dernierMessage.contenu}
                          </p>
                        )}
                      </div>
                      {contact.dernierMessage && !contact.dernierMessage.lu && (
                        <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className={`${
          isMobileContactsOpen ? 'hidden' : 'flex'
        } md:flex flex-1 flex-col`}>
          {selectedContact ? (
            <>
              {/* Chat Header */}
              <div className="bg-gray-900/50 border-b border-gray-800 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="relative">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full overflow-hidden">
                        {selectedContact.photoProfile ? (
                          <img 
                            src={selectedContact.photoProfile} 
                            alt={selectedContact.nom}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <span className="text-white font-semibold">
                              {selectedContact.nom.charAt(0)}
                            </span>
                          </div>
                        )}
                      </div>
                      {selectedContact.enLigne && (
                        <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-400 border-2 border-gray-900 rounded-full"></div>
                      )}
                    </div>
                    <div>
                      <h3 className="font-medium text-white">{selectedContact.nom}</h3>
                      <p className="text-xs text-gray-400">
                        {selectedContact.enLigne ? 'En ligne' : 'Hors ligne'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button className="p-2 hover:bg-gray-800 rounded-lg transition-all">
                      <Phone className="h-4 w-4" />
                    </button>
                    <button className="p-2 hover:bg-gray-800 rounded-lg transition-all">
                      <Video className="h-4 w-4" />
                    </button>
                    <button className="p-2 hover:bg-gray-800 rounded-lg transition-all">
                      <MoreVertical className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((message) => {
                  const isOwn = message.expediteurId === localStorage.getItem('userId');
                  return (
                    <div
                      key={message._id}
                      className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
                          isOwn
                            ? 'bg-blue-500 text-white'
                            : 'bg-gray-800 text-white'
                        }`}
                      >
                        <p className="text-sm">{message.contenu}</p>
                        <p className={`text-xs mt-1 ${
                          isOwn ? 'text-blue-100' : 'text-gray-400'
                        }`}>
                          {formatTime(message.dateEnvoi)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Message Input */}
              <div className="bg-gray-900/50 border-t border-gray-800 p-4">
                <div className="flex items-center space-x-3">
                  <button className="p-2 hover:bg-gray-800 rounded-lg transition-all">
                    <Paperclip className="h-5 w-5 text-gray-400" />
                  </button>
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      placeholder="Tapez votre message..."
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                      className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
                    />
                    <button className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-700 rounded-lg transition-all">
                      <Smile className="h-4 w-4 text-gray-400" />
                    </button>
                  </div>
                  <button
                    onClick={sendMessage}
                    disabled={!newMessage.trim()}
                    className="p-3 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-700 disabled:cursor-not-allowed rounded-xl transition-all"
                  >
                    <Send className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <div className="w-20 h-20 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search className="h-8 w-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-white mb-2">Sélectionnez une conversation</h3>
                <p className="text-gray-400">Choisissez un contact pour commencer à discuter</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};