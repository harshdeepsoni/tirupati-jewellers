import React from 'react';
import { LogOut, X } from 'lucide-react';

/**
 * Reusable Luxury Confirmation Modal before signing out (Admin & Customer)
 */
const LogoutConfirmModal = ({
  isOpen,
  onCancel,
  onConfirm,
  title = 'Confirm Sign Out',
  message = 'Are you sure you want to log out of your Tirupati Jewellers account?',
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-sm bg-white border border-[#DDD4C0] rounded-2xl shadow-2xl p-6 text-left space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="w-11 h-11 rounded-full bg-[#FAF7F0] border border-[#DDD4C0] flex items-center justify-center shrink-0">
            <LogOut className="w-5 h-5 text-[#C49338]" />
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="p-1 text-[#8C7E72] hover:text-[#2D211C] rounded-lg cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-1.5">
          <h3 className="font-serif text-xl text-[#2D211C] font-normal">
            {title}
          </h3>
          <p className="text-xs text-[#74685F] leading-relaxed font-sans">
            {message}
          </p>
        </div>

        <div className="flex items-center gap-3 pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-2.5 px-4 bg-[#FAF7F0] hover:bg-[#F0E7D6] text-[#2D211C] border border-[#DDD4C0] rounded-xl text-xs font-semibold tracking-wide transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 py-2.5 px-4 bg-[#193C32] hover:bg-[#142F27] text-white rounded-xl text-xs font-semibold tracking-wider uppercase shadow-sm transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5 text-[#C49338]" />
            <span>Yes, Logout</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default LogoutConfirmModal;
