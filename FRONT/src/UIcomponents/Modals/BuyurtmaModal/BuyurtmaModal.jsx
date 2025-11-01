// BuyurtmaModal.jsx (TO'G'RILANGAN VERSIYASI)
import React, { useState, useEffect } from 'react';
import './BuyurtmaModal.css';

// onBuyClick o'rniga onBuy propini qabul qilamiz
const BuyurtmaModal = ({ show, product, onClose, onBuy, onRent }) => {
    // Mahsulot sonini boshqarish uchun state
    const [quantity, setQuantity] = useState(1);

    // Modal ochilganda sonini 1 ga tiklash
    useEffect(() => {
        if (show) {
            setQuantity(1);
        }
    }, [show]);

    // Narxning NaN bo'lishining oldini olish
    if (!show || !product || product.newPrice === undefined) {
        return null;
    }
    
    // Hisoblangan narxni 2 xona aniqlikda chiqarish
    const totalPrice = (product.newPrice * quantity).toFixed(2);

    // Soni o'zgartirish funksiyalari
    const handleQuantityChange = (e) => {
        const value = Math.max(1, parseInt(e.target.value) || 1);
        setQuantity(value);
    };

    const handleIncrement = () => {
        setQuantity(prev => prev + 1);
    };

    const handleDecrement = () => {
        if (quantity > 1) {
            setQuantity(prev => prev - 1);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="buyurtma-modal" onClick={e => e.stopPropagation()}> 
                {/* Overlay bosilganda modal yopilmasligi uchun stopPropagation */}

                {/* CHAP/O'NG QISM: RASM VA NOMI */}
                <div className="modal-header-info">
                    <img
                        src={product.imageUrl || product.image}
                        alt={product.name}
                        className="product-modal-image"
                    />
                    <div className="product-modal-title">
                        {/* ✅ ORTIQCHA H3 LAR TOZALANDI */}
                        <h3>{product.name}</h3> 
                        <p>{product.category}, kitobi.</p>
                        <span className='category-price'>${product.newPrice}</span>
                    </div>
                </div>

                {/* O'RTA QISM: SONINI BOSHQARISH */}
                <div className="modal-body-controls">
                    <label className="quantity-label">
                        Mahsulot soni:
                    </label>
                    <div className="quantity-control">
                        <button
                            className="qty-btn minus"
                            onClick={handleDecrement}
                            disabled={quantity === 1}
                        >
                            –
                        </button>
                        <input
                            type="number"
                            value={quantity}
                            onChange={handleQuantityChange}
                            min="1"
                            className="qty-input"
                        />
                        <button
                            className="qty-btn plus"
                            onClick={handleIncrement}
                        >
                            +
                        </button>
                    </div>
                    <p className="total-price">
                        Jami narx: <span>${totalPrice}</span>
                    </p>
                </div>

                {/* PASTKI QISM: TUGMALAR */}
                <div className="modal-footer-actions">
                    <button
                        className="action-btn cancel-btn"
                        onClick={onClose}
                    >
                        Bekor qilish
                    </button>
                    <button
                        className="action-btn rent-btn"
                        onClick={() => onRent(product, quantity)} 
                    >
                        Ijaraga olish
                    </button>
                    <button
                        className="action-btn buy-btn"
                        // ✅ TUZATILDI: onBuyClick o'rniga propdagi onBuy ishlatildi
                        onClick={() => onBuy(product, quantity)}
                    >
                        Sotib olish
                    </button>
                </div>
            </div>
        </div>
    );
};

export default BuyurtmaModal;