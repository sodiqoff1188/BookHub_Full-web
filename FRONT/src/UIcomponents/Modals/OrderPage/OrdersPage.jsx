// src/UIcomponents/Modals/OrderPage/OrdersPage.jsx (YAKUNIY KOD)

import React from 'react'; 
import './OrderPage.css'; 
import { FaTrashAlt } from 'react-icons/fa'; 

const STATUSES = ['Yangi', 'Tasdiqlandi', 'Yetkazilmoqda', 'Yakunlandi', 'Bekor qilindi'];

// Timestamp formatlash funksiyasi
const formatTimestamp = (timestamp) => {
    if (timestamp && typeof timestamp.toDate === 'function') {
        return timestamp.toDate().toLocaleString('uz-UZ', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    }
    try {
        return new Date(timestamp).toLocaleString('uz-UZ', { year: 'numeric', month: 'short', day: 'numeric' });
    } catch {
        return 'Sana aniqlanmadi';
    }
};


// Faqat orders, onUpdateStatus va onDeleteOrder qabul qilinadi
const OrdersPage = ({ orders = [], onUpdateStatus, onDeleteOrder }) => { 

    // 🏆 ASOSIY MANTIQA: Ro'yxatni shu yerda saralash
    const sortedOrders = [...orders].sort((a, b) => {
        const isA_Cancelled = a.status === 'Bekor qilindi';
        const isB_Cancelled = b.status === 'Bekor qilindi';

        // 1. Bekor qilinganlarni oxiriga tushirish
        if (isA_Cancelled && !isB_Cancelled) {
            return 1;
        }
        if (!isA_Cancelled && isB_Cancelled) {
            return -1;
        }
        
        // 2. Qolgan buyurtmalarni sanasi bo'yicha saralash (eng yangisi yuqorida)
        if (a.firebaseTimestamp && b.firebaseTimestamp) {
            const dateA = a.firebaseTimestamp.seconds;
            const dateB = b.firebaseTimestamp.seconds;
            return dateB - dateA; 
        }

        return 0;
    });

    const handleStatusChange = (orderId, event) => {
        const newStatus = event.target.value;
        if (onUpdateStatus) {
            onUpdateStatus(orderId, newStatus); 
        }
    };


    if (sortedOrders.length === 0) {
        return (
            <div className="orders-container">
                <h1 className="orders-title">Buyurtmalar Ro‘yxati</h1>
                <p className="no-orders-message">Hozircha buyurtmalar yo‘q.</p>
            </div>
        );
    }

    return (
        <div className="orders-container">
            
            <h1 className="orders-title">Buyurtmalar Ro‘yxati ({sortedOrders.length})</h1>

            {/* KATTA BOX / TABLITSA QISMI */}
            <div className="orders-main-box">

                {/* Tablitsa sarlavhalari */}
                <div className="order-row header">
                    <div className="col col-user">Mijoz (Tel)</div>
                    <div className="col col-product">Mahsulot</div>
                    <div className="col col-qty">Soni</div>
                    <div className="col col-promo">Promokod</div>
                    <div className="col col-total">Jami</div>
                    <div className="col col-status">Holat</div>
                    <div className="col col-actions">Harakat</div>
                </div>
                

                {/* Buyurtmalar ro'yxati */}
                {sortedOrders.map((order) => {
                    const isCancelled = order.status === 'Bekor qilindi';

                    return (
                        <div key={order.id} className={`order-row data ${isCancelled ? 'is-cancelled' : ''}`}>

                            {/* Mijoz */}
                            <div className="col col-user">
                                <img src={order.userAvatar || '/default-avatar.jpg'} alt={order.name || 'Mijoz'} className="user-avatar" />
                                <div className='user-details'>
                                    <span>{order.name || 'Nomaʼlum mijoz'}</span>
                                    <small>{order.phone || 'Tel: Yo‘q'}</small>
                                </div>
                            </div>

                            {/* Mahsulot Detallari */}
                            <div className="col col-product">
                                 <img 
                                    src={order.productImage || '/default-product.jpg'} 
                                    alt={order.productName || 'Mahsulot'} 
                                    className="product-thumb" 
                                />
                                 <div>
                                    <span>{order.productName || 'Mahsulot nomi yo‘q'}</span>
                                    <small className='order-address'>{order.address || 'Manzil yo‘q'}</small>
                                </div>
                            </div>

                            {/* Soni */}
                            <div className="col col-qty">{order.totalQuantity} ta</div>

                            {/* Promokod */}
                            <div className="col col-promo">
                                <span className={order.promoCode === 'Promokod yo‘q' ? 'no-promo' : 'has-promo'}>
                                    {order.promoCode || 'Promokod yo‘q'}
                                </span>
                            </div>

                            {/* Jami */}
                            <div className="col col-total">${(order.totalPrice || 0).toFixed(2)}</div>
                            
                            {/* Holatni boshqarish maydoni */}
                            <div className="col col-status status-control">
                                <select
                                    value={order.status || 'Yangi'} 
                                    onChange={(e) => handleStatusChange(order.id, e)} 
                                    className={`status-select status-${(order.status || 'Yangi').toLowerCase().replace(' ', '-')}`}
                                >
                                    {STATUSES.map(status => (
                                        <option key={status} value={status}>{status}</option>
                                    ))}
                                </select>
                                <small className='order-date'>{formatTimestamp(order.firebaseTimestamp || order.date)}</small>
                            </div>

                          
                        </div>
                    )
                })}

            </div>
        </div>
    );
};
export default OrdersPage;