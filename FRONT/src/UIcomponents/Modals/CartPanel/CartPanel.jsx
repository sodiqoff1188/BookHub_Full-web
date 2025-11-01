// src/UIcomponents/Modals/CartPanel/CartPanel.jsx

import React, { useState } from "react";
import { FaTimes } from 'react-icons/fa';
import './CartPanel.css';
import { toast } from 'react-toastify';

// Muhim modallar
import BuyurtmaModal from '../BuyurtmaModal/BuyurtmaModal';
// import IjaraModal from '../BuyurtmaModal/IjaraModal';
import AddressModal from '../AdressModal/AdressModal';

const CartPanel = ({
    cartItems: items = [],
    userOrders = [],
    onRemove,
    onClearAll,        // ⚡ hammasini o‘chirish uchun prop
    isOpen,
    onClose,
    onFinalBuy,
    onFinalBuySuccess
}) => {
    const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
    const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
    const [isRentModalOpen, setIsRentModalOpen] = useState(false);

    const [selectedProduct, setSelectedProduct] = useState(null);
    const [purchaseDataState, setPurchaseDataState] = useState(null);
    const [rentDataState, setRentDataState] = useState(null);

    // --- MODAL FUNKSIYALAR ---
    const handleOrderClick = (product) => {
        setSelectedProduct(product);
        setIsOrderModalOpen(true);
    };

    const handleCloseOrderModal = () => {
        setIsOrderModalOpen(false);
        setSelectedProduct(null);
    };

    const handleCloseAddressModal = () => {
        setIsAddressModalOpen(false);
        setPurchaseDataState(null);
    };

    const handleCloseRentModal = () => {
        setIsRentModalOpen(false);
        setRentDataState(null);
    };

    // --- XARID MANTIQI ---
    const handleBuy = (product, quantity) => {
        setPurchaseDataState({ product, quantity });
        handleCloseOrderModal();
        setIsAddressModalOpen(true);
    };

    const handleFinalBuy = (finalData) => {
        const newOrder = {
            id: Date.now(),
            type: 'purchase',
            status: 'Yangi',
            date: new Date().toISOString(),
            productId: finalData.product.id,
        };
        onFinalBuy(newOrder);
        handleCloseAddressModal();
    };

    // --- IJARA MANTIQI ---
    const handleRent = (product, quantity) => {
        setRentDataState({ product, quantity });
        setIsOrderModalOpen(false);
        setIsRentModalOpen(true);
    };

    const handleFinalRent = (rentData) => {
        const newRentOrder = {
            id: Date.now(),
            type: 'rent',
            status: 'Yangi',
            date: new Date().toISOString()
        };
        onFinalBuy(newRentOrder);
        handleCloseRentModal();
    };

    // --- SAVATNI TOZALASH ---
    const handleClearAllItems = () => {
        if (items.length > 0) {
            onClearAll(); // ⚡ tashqaridan kelgan clearAll funksiyani chaqiramiz
            // toast.success("Savatdagi barcha mahsulotlar olib tashlandi.");w
        } else {
            toast.info("Savat allaqachon bo‘sh.");
        }
    };

    // --- MAXSULOTNI QABUL QILISH ---
    const handleClaimProduct = async (orderId, productName) => {
        if (window.confirm(`Siz "${productName}" buyurtmasini olganingizni tasdiqlaysizmi?`)) {
            toast.success(`Xaridingiz uchun rahmat! Tez orada yangi mahsulotlarni buyurtma qilishingiz mumkin.`, { autoClose: 5000 });
            if (onFinalBuySuccess) {
                onFinalBuySuccess(orderId);
            }
        }
    };

    // --- KARTA KOMPONENTI ---
    const CartItemCard = ({ item }) => {
        const confirmedOrder = userOrders.find(order =>
            (order.productID === item.id || (order.product && order.product.id === item.id)) &&
            order.status === 'Tasdiqlandi'
        );

        const pendingOrder = userOrders.find(order =>
            (order.productID === item.id || (order.product && order.product.id === item.id)) &&
            order.status !== 'Bekor qilindi' && order.status !== 'Yakunlandi'
        );

        const isConfirmed = !!confirmedOrder;
        const isPending = !!pendingOrder;

        return (
            <div key={item.id} className="favorite-card cart-item-card">
                <div className="flex-img-item">
                    <img src={item.imageUrl || item.image} alt={item.name} className="favorite-image" />
                    <div className="favorite-info">
                        <h4>{item.name}</h4>
                        <span>${item.price}</span>
                    </div>
                </div>

                <div className="item-actions">
                    {isConfirmed ? (
                        <button
                            className="purchased-button enabled"
                            onClick={() => handleClaimProduct(confirmedOrder.id, item.name)}
                        >
                            Maxsulotni oldim
                        </button>
                    ) : (
                        <button
                            className={`order-button ${isPending ? 'pending' : ''}`}
                            disabled={isPending}
                            title={isPending ? "Admin tasdiqlashini kuting..." : "Sotib Olish / Ijaraga Olish"}
                            onClick={!isPending ? () => handleOrderClick(item) : undefined}
                        >
                            {isPending ? "Tasdiqlanish kutilmoqda..." : "Sotib Olish / Ijaraga Olish"}
                        </button>
                    )}

                    {!isConfirmed && !isPending && (
                        <button className="remove-btn" onClick={() => onRemove(item.id)}>
                            <FaTimes className='remove-btn-icon' />
                        </button>
                    )}
                </div>
            </div>
        );
    };

    // --- RETURN ---
    return (
        <div className={`cart-panel ${isOpen ? "open" : ""}`}>
            <div className="favorites-header">
                <h2>Savat</h2>
                <button className="close-btn" onClick={onClose}><FaTimes /></button>
            </div>

            {items.length === 0 ? (
                <p className="no-favorites">Savat bo‘sh</p>
            ) : (
                <div className="favorites-list">
                    {items.map(item => (
                        <CartItemCard key={item.id} item={item} />
                    ))}
                    <button className="clear-all-btn" onClick={handleClearAllItems}>
                        Savatni Tozalash
                    </button>
                </div>
            )}

            {/* 1. Buyurtma/Ijara Modal */}
            {isOrderModalOpen && selectedProduct && (
                <BuyurtmaModal
                    show={isOrderModalOpen}
                    product={selectedProduct}
                    onClose={handleCloseOrderModal}
                    onBuy={handleBuy}
                    onRent={handleRent}
                />
            )}

            {/* 2. Manzil Modal */}
            {isAddressModalOpen && purchaseDataState && (
                <AddressModal
                    show={isAddressModalOpen}
                    data={purchaseDataState}
                    onClose={handleCloseAddressModal}
                    onConfirmBuy={handleFinalBuy}
                />
            )}

            {/* 3. Ijara Modal */}
            {isRentModalOpen && rentDataState && (
                <IjaraModal
                    show={isRentModalOpen}
                    product={rentDataState.product}
                    quantity={rentDataState.quantity}
                    onClose={handleCloseRentModal}
                    onFinalRent={handleFinalRent}
                />
            )}
        </div>
    );
};

export default CartPanel;
