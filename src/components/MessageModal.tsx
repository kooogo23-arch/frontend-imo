import React, { useState } from 'react';
import { X, Send } from 'lucide-react';

interface MessageModalProps {
  fournisseurId: string;
  onClose: () => void;
}

export const MessageModal: React.FC<MessageModalProps> = ({ fournisseurId, onClose }) => {
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const handleSend = async () => {
    if (!message.trim()) return;
    
    setSending(true);
    try {
      // Logique d'envoi de message
      console.log('Envoi message à:', fournisseurId, message);
      onClose();
    } catch (error) {
      console.error('Erreur envoi message:', error);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 rounded-2xl w-full max-w-md border border-gray-700">
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <h2 className="text-xl font-semibold text-white">Envoyer un message</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-800 rounded-lg transition-all">
            <X className="h-5 w-5 text-gray-400" />
          </button>
        </div>
        
        <div className="p-6">
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tapez votre message..."
            className="w-full h-32 p-4 bg-gray-800 border border-gray-600 rounded-xl text-white placeholder-gray-400 resize-none focus:outline-none focus:border-blue-500"
          />
          
          <div className="flex justify-end space-x-3 mt-4">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-400 hover:text-white transition-all"
            >
              Annuler
            </button>
            <button
              onClick={handleSend}
              disabled={!message.trim() || sending}
              className="flex items-center space-x-2 px-6 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              <Send className="h-4 w-4" />
              <span>{sending ? 'Envoi...' : 'Envoyer'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};