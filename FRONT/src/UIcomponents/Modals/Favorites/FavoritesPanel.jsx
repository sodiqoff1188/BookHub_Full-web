import React from 'react';
import { FaTimes } from 'react-icons/fa';
import './FavoritesPanel.css';

const FavoritesPanel = ({ favorites = [], onRemove, onClearAll, isOpen, onClose }) => {
  return (
    <div className={`favorites-panel ${isOpen ? 'open' : ''}`}>
      <div className="favorites-header">
        <h2>Sevimlilar</h2>
        <button className="close-btn" onClick={onClose}>
          <FaTimes />
        </button>
      </div>

      {favorites.length > 0 ? (
        <div className="favorites-list">
          {favorites.map(item => (
            <div key={item.id} className="favorite-card">
              <div className="flex-img-item">
                <img src={item.imageUrl} alt={item.name} className="favorite-image" />
                <div className="favorite-info">
                  <h4>{item.name}</h4>
                  <span>${item.newPrice}</span>
                </div>
              </div>
              <button className="remove-btn" onClick={() => onRemove(item.id)}>
                <FaTimes className='remove-btn-icon'/>
              </button>
            </div>
          ))}
          <button className="clear-all-btn" onClick={onClearAll}>
            Barchasini o‘chirish
          </button>
        </div>
      ) : (
        <p className="no-favorites">Yoqtrilgan Kitoblar Yoq.</p>
      )}
    </div>
  );
};

export default FavoritesPanel;
