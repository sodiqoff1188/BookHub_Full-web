// src/App.jsx (TO'LIQ TO'G'IRLANGAN KOD)

import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
// 🔥 Firebase importlari
import { 
    collection, onSnapshot, query, orderBy, 
    doc, updateDoc, deleteDoc 
} from 'firebase/firestore'; 
// 🔥 db obyekti: Yo'lni tekshiring!
import { db } from '../../FRONT/src/firebase'; 
// import { toast } from 'react-toastify'; 

import Sidebar from './components/Sidebar/Sidebar'; 
import './App.css'; 

// 📦 Komponentlar
import Dashboard from './components/Dashboard/Dashboard';
import Products from './components/Products/Products';
import OrdersPage from '../../FRONT/src/UIcomponents/Modals/OrderPage/OrdersPage'; 
import ConfirmModal from './components/ConfirmModal/ConfirmModal';

function App() {
    
    const [purchaseOrders, setPurchaseOrders] = useState([]); 
    const [isLoading, setIsLoading] = useState(true);

    // ------------------------------------------------------------------
    // ✅ 1. deleteOrder: Buyurtmani Firebase'dan o'chirish funksiyasi
    // ------------------------------------------------------------------
    const deleteOrder = async (orderId) => {
        // O'chirishni tasdiqlash
        if (<ConfirmModal/>) {
            return; 
        }
        
        // 🛑 OPTIMISTIK YANGILASH
        setPurchaseOrders(prevOrders => prevOrders.filter(order => order.id !== orderId));

        try {
            if (!orderId) {
                console.error("O'chirish uchun orderId topilmadi.");
                return;
            }

            const orderRef = doc(db, "orders", orderId);
            await deleteDoc(orderRef); 
            
            console.log(`Buyurtma ${orderId} muvaffaqiyatli o'chirildi!`);
            // toast.success("Buyurtma o'chirildi!"); 

        } catch (error) {
            console.error("Buyurtmani o'chirishda xato:", error);
            // toast.error("O'chirishda xato yuz berdi."); 
        }
    };

    // ------------------------------------------------------------------
    // ✅ 2. updateOrderStatus: Statusni yangilash
    // ------------------------------------------------------------------
    const updateOrderStatus = async (orderId, newStatus) => {
        
        // 🔥 1. MUHIM TEKSHIRUV: Status string ekanligini tekshirish
        if (typeof newStatus !== 'string' || !newStatus) {
            console.error("Buyurtma holatini yangilashda xato: Status noto'g'ri turda uzatildi.", { newStatusType: typeof newStatus, value: newStatus });
            return; 
        }

        // 🔥 2. MUHIM TEKSHIRUV: orderId string ekanligini tekshirish
        if (!orderId || typeof orderId !== 'string') { 
            console.error("Buyurtma holatini yangilashda xato: orderId string emas yoki mavjud emas.", { orderIdType: typeof orderId, value: orderId });
            return; 
        }

        // 🛑 OPTIMISTIK YANGILASH
        setPurchaseOrders(prevOrders => {
            return prevOrders.map(order => 
                order.id === orderId ? { ...order, status: newStatus } : order
            );
        });

        try {
            // Endi orderId to'g'ri ekanligiga ishonch hosil qildik
            const orderRef = doc(db, "orders", orderId); // Bu 75-qatorga yaqin joy
            
            // 🛑 BEKOR QILISH MANTIG'I
            if (newStatus === 'Bekor qilindi') {
                
                const currentOrder = purchaseOrders.find(order => order.id === orderId);
                
                if (currentOrder && currentOrder.userId && (currentOrder.productID || (currentOrder.product && currentOrder.product.id))) {
                    
                    const userId = currentOrder.userId;
                    const productId = currentOrder.productID || currentOrder.product.id; 

                    // Mijozning savatidagi mahsulotni o'chirish
                    const userCartItemRef = doc(db, "users", userId, "cart", productId);
                    try {
                        await deleteDoc(userCartItemRef); 
                        console.log(` Bekor qilindi: Mijoz ${userId} savatidan mahsulot ${productId} olib tashlandi.`);
                    } catch (e) {
                         console.warn("Mijoz savatidan mahsulot o'chirishda muammo: U avvalroq o'chirilgan bo'lishi mumkin.");
                    }
                }
            }
            
            // 🛑 Buyurtma holatini FIREBASE'da yangilash
            await updateDoc(orderRef, {
                status: newStatus,
                lastUpdated: new Date().toISOString() 
            });
            
        } catch (error) {
            console.error("Buyurtma holatini yangilashda xato:", error);
        }
    };

    // 🏆 Buyurtma Yakunlash Funksiyasi (Admin panelda foydalanilmasa ham, App.jsx da qolsin)
    const handleFinalBuySuccess = async (orderId) => {
        
        await updateOrderStatus(orderId, 'Yakunlandi');
        
        const orderToComplete = purchaseOrders.find(order => order.id === orderId);
        
        if (orderToComplete && orderToComplete.userId) {
             const userId = orderToComplete.userId;
             const productId = orderToComplete.productID || (orderToComplete.product && orderToComplete.product.id);
             
             if(productId) {
                 const userCartItemRef = doc(db, "users", userId, "cart", productId);
                 try {
                     await deleteDoc(userCartItemRef);
                     console.log(`Buyurtma yakunlandi: Savatdan mahsulot ${productId} olib tashlandi.`);
                 } catch (e) {
                     console.warn("Yakuniy savatdan o'chirishda muammo.");
                 }
             }
        }
    }


    // 🛑 3. useEffect: Firebase'dan real-time ma'lumotlarni olish
    useEffect(() => {
        setIsLoading(true);
        
        const ordersQuery = query(
            collection(db, "orders"), 
            orderBy("firebaseTimestamp", "desc")
        );

        const unsubscribe = onSnapshot(ordersQuery, (snapshot) => {
            const fetchedOrders = [];
            snapshot.forEach((doc) => {
                fetchedOrders.push({
                    id: doc.id, 
                    status: doc.data().status || 'Yangi', 
                    ...doc.data()
                });
            });
            
            setPurchaseOrders(fetchedOrders);
            setIsLoading(false);

        }, (error) => {
            console.error("Admin Panel: Buyurtmalarni o'qishda xato:", error);
            setIsLoading(false);
        });

        return () => unsubscribe(); 
    }, []); 

    // ------------------------------------------------------------------
    // ✅ 4. Buyurtmalarni Faol va Tarixiyga ajratish
    // ------------------------------------------------------------------
    const activeOrders = purchaseOrders.filter(
        order => order.status !== 'Yakunlandi' && order.status !== 'Bekor qilindi'
    );
    
    const historicalOrders = purchaseOrders.filter(
        order => order.status === 'Yakunlandi' || order.status === 'Bekor qilindi'
    );


    if (isLoading) {
        return <div className="loading-state">Ma'lumotlar yuklanmoqda...</div>; 
    }

    return (
        <Router>
            <div className="app-container">
                <Sidebar /> 
                <div className="content-container">
                    <Routes>
                        <Route path='/dashboard' element={<Dashboard/>} />
                        <Route path='/products' element={<Products/>}/>
                        
                        {/* ✅ ORDERS PAGE */}
                        <Route
                            path="/orders" 
                            element={
                                <OrdersPage 
                                    orders={activeOrders} 
                                    historicalOrders={historicalOrders} 
                                    onUpdateStatus={updateOrderStatus} 
                                    onDeleteOrder={deleteOrder} 
                                /> 
                            }
                        />

                        <Route path="/" element={<Dashboard/>} /> 
                    </Routes>
                </div>
            </div>
        </Router>
    );
}

export default App;