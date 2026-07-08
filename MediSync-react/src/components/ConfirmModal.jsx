import React from 'react';
import CloseIcon from '@mui/icons-material/Close';

const ConfirmModal = ({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  type = 'info'
}) => {
  if (!isOpen) return null;

  const typeConfig = {
    danger: {
      btnClass: 'bg-red-600 hover:bg-red-700 focus:ring-red-500 text-white',
      titleClass: 'text-red-700'
    },
    success: {
      btnClass: 'bg-green-600 hover:bg-green-700 focus:ring-green-500 text-white',
      titleClass: 'text-green-700'
    },
    warning: {
      btnClass: 'bg-amber-600 hover:bg-amber-700 focus:ring-amber-500 text-white',
      titleClass: 'text-amber-700'
    },
    info: {
      btnClass: 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-500 text-white',
      titleClass: 'text-blue-700'
    }
  };

  const currentType = typeConfig[type] || typeConfig.info;

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity" 
        onClick={onCancel}
      />

      {/* Modal Card */}
      <div className="relative bg-white rounded-xl shadow-2xl max-w-sm w-full p-6 overflow-hidden transform transition-all duration-200 scale-100 animate-in fade-in zoom-in-95 pointer-events-auto">
        
        {/* Close Button */}
        <button 
          onClick={onCancel}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <CloseIcon style={{ fontSize: '20px' }} />
        </button>

        {/* Title */}
        <h3 className={`text-lg font-bold ${currentType.titleClass} mb-2`}>
          {title}
        </h3>

        {/* Message */}
        <p className="text-gray-600 text-sm mb-6 leading-relaxed">
          {message}
        </p>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-300 transition-all"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className={`px-4 py-2 text-sm font-medium rounded-lg focus:outline-none focus:ring-2 transition-all ${currentType.btnClass}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
