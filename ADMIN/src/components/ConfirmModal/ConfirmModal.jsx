// ConfirmModal.jsx
import React from 'react';
import './ConfirmModal.css';

const ConfirmModal = ({ show, message, onConfirm, onCancel }) => {
  if (!show) {
    return null; // Agar 'show' false bo'lsa, hech narsa ko'rsatma
  }

  const handleConfirm = () => {
    onConfirm(); // 'OK' bosilganda tasdiqlash funksiyasini chaqirish
  };

  const handleCancel = () => {
    onCancel(); // 'Otmena' bosilganda bekor qilish funksiyasini chaqirish
  };

  return (
    <div className="modal-backdrop">
      <div className="custom-modal">
        {/* Rasmdagi 'Сообщение с localhost:5174:' qismi uchun: */}
        <div className="modal-header">
          Butunlay o'chirib yuboriladi!
        </div>
        
        {/* Sizning asosiy savolingiz: */}
        <div className="modal-body">
          <p>Haqiqatdan ham bu maxsulotni o'chirmoqchimisiz?</p>
        </div>
        
        {/* Tugmalar joylashgan qism: */}
        <div className="modal-footer">
          <button 
            className="modal-button primary-button" 
            onClick={handleConfirm}
          >
            Ha
          </button>
          <button 
            className="modal-button secondary-button" 
            onClick={handleCancel}
          >
            Bekor qilish
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;