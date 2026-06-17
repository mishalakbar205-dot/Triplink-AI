import { AlertCircle, X } from 'lucide-react';

const ConfirmationModal = ({ isOpen, onClose, onConfirm, title, message, isLoading }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 animate-in fade-in duration-300">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-text-dark/40 backdrop-blur-md"
        onClick={onClose}
      ></div>

      {/* Modal Card */}
      <div className="bg-white w-full max-w-md rounded-[40px] shadow-2xl relative z-10 overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-10 duration-500 border border-white/20">
        <div className="p-10 flex flex-col items-center text-center">
          
          {/* Warning Icon */}
          <div className="w-24 h-24 bg-red-50 rounded-[32px] flex items-center justify-center mb-8 rotate-3 hover:rotate-0 transition-transform duration-500">
             <AlertCircle className="w-12 h-12 text-red-500" />
          </div>

          <h3 className="text-3xl font-bold text-text-dark mb-4 tracking-tight">{title || 'Are you sure?'}</h3>
          <p className="text-text-medium leading-relaxed mb-10 text-lg">
            {message || 'This action cannot be undone. All related data will be permanently removed.'}
          </p>

          <div className="flex flex-col w-full gap-4">
            <button
              onClick={onConfirm}
              disabled={isLoading}
              className="w-full bg-red-500 text-white rounded-2xl py-4 font-bold text-lg shadow-xl shadow-red-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : 'Yes, Delete Permanently'}
            </button>
            <button
              onClick={onClose}
              disabled={isLoading}
              className="w-full bg-brand-bg text-text-dark border-2 border-border-light rounded-2xl py-4 font-bold text-lg hover:bg-white hover:border-text-light transition-all active:scale-[0.98]"
            >
              Cancel
            </button>
          </div>
        </div>

        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 p-2 text-text-light hover:text-text-dark transition-colors"
        >
          <X className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};

export default ConfirmationModal;
