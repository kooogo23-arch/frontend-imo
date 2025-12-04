import React, { useEffect } from 'react';
import { CheckCircle, AlertCircle, X } from 'lucide-react';

interface SoftAlertProps {
  show: boolean;
  type: 'success' | 'error';
  message: string;
  onClose: () => void;
  duration?: number;
}

export const SoftAlert: React.FC<SoftAlertProps> = ({ 
  show, 
  type, 
  message, 
  onClose, 
  duration = 3000 
}) => {
  useEffect(() => {
    if (show && duration > 0) {
      const timer = setTimeout(onClose, duration);
      return () => clearTimeout(timer);
    }
  }, [show, duration, onClose]);

  if (!show) return null;

  return (
    <div className="fixed top-4 right-4 z-50 animate-in slide-in-from-right duration-300">
      <div className={`flex items-center space-x-3 px-4 py-3 rounded-xl shadow-lg backdrop-blur-sm border ${
        type === 'success' 
          ? 'bg-green-600/90 border-green-500/50 text-white' 
          : 'bg-red-600/90 border-red-500/50 text-white'
      }`}>
        {type === 'success' ? (
          <CheckCircle className="h-5 w-5" />
        ) : (
          <AlertCircle className="h-5 w-5" />
        )}
        <span className="font-medium">{message}</span>
        <button onClick={onClose} className="p-1 hover:bg-white/20 rounded">
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};