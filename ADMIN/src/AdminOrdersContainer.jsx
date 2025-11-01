// src/components/AdminOrdersContainer/AdminOrdersContainer.jsx (YAKUNIY KOD)

import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, doc, updateDoc, deleteDoc } from 'firebase/firestore'; 
import { db } from '../../firebase-config'; // Sizning Firebase ulanishingiz
import OrdersPage from '../../UIcomponents/Modals/OrderPage/OrdersPage';

const AdminOrdersContainer = () => {
    const [allOrders, setAllOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Buyurtmalarni real-time yuklash
    useEffect(() => {
        const ordersRef = collection(db, 'orders');

        const unsubscribe = onSnapshot(ordersRef, (snapshot) => {
            const fetchedOrders = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                status: doc.data().status || 'Yangi'
            }));

            setAllOrders(fetchedOrders);
            setLoading(false);
        }, (err) => {
            console.error("Buyurtmalarni yuklashda xato:", err);
            setError("Buyurtmalarni yuklab bo'lmadi.");
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    // 🏆 ASOSIY MANTIQA: Buyurtmalarni saralash (Bekor qilinganlar oxirga tushadi)
    const sortedOrders = [...allOrders].sort((a, b) => {
        const isA_Cancelled = a.status === 'Bekor qilindi';
        const isB_Cancelled = b.status === 'Bekor qilindi';

        // 1. Bekor qilinganlarni oxiriga tushirish
        if (isA_Cancelled && !isB_Cancelled) {
            return 1; // A ni pastga
        }
        if (!isA_Cancelled && isB_Cancelled) {
            return -1; // B ni pastga
        }
        
        // 2. Qolgan buyurtmalarni sanasi bo'yicha saralash (eng yangisi yuqorida)
        if (a.firebaseTimestamp && b.firebaseTimestamp) {
            const dateA = a.firebaseTimestamp.seconds;
            const dateB = b.firebaseTimestamp.seconds;
            return dateB - dateA; // Eng yangisi yuqorida (DESCENDING)
        }

        return 0; // Tartibini o'zgartirmaslik
    });


    // ✅ STATUS YANGILASH FUNKSIYASI (Firebase'ga saqlash)
    const handleUpdateStatus = async (orderId, newStatus) => {
        try {
            const orderDocRef = doc(db, 'orders', orderId);
            await updateDoc(orderDocRef, { status: newStatus }); 
            console.log(`Buyurtma ${orderId} statusi ${newStatus} ga yangilandi.`);
        } catch (e) {
            console.error("Statusni yangilashda xato: ", e);
            alert("Statusni yangilashda xato yuz berdi. Konsolni tekshiring!");
        }
    };
    
    // ✅ O'CHIRISH FUNKSIYASI
    const handleDelete = async (orderId) => {
        if (window.confirm("Buyurtmani butunlay o'chirmoqchimisiz?")) {
            try {
                const orderDocRef = doc(db, 'orders', orderId);
                await deleteDoc(orderDocRef);
                alert("Buyurtma o'chirildi.");
            } catch (e) {
                console.error("O'chirishda xato: ", e);
                alert("O'chirishda xato yuz berdi.");
            }
        }
    };

    if (loading) return <div className="loading-message">Buyurtmalar yuklanmoqda...</div>;
    if (error) return <div className="error-message">{error}</div>;

    return (
        <OrdersPage
            orders={sortedOrders}
            onUpdateStatus={handleUpdateStatus} 
            onDelete={handleDelete}
        />
    );
};

export default AdminOrdersContainer;