// src/App.jsx (Yakuniy va to'g'irlangan versiya)

import React, { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
// ✅ Importlar to'liq: doc va updateDoc buyurtmani yangilash uchun qo'shildi
import { collection, getDocs, addDoc, onSnapshot, query, orderBy, doc, updateDoc } from 'firebase/firestore'; 
import { db } from './firebase';
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// 📦 Componentlar (O'zgarishsiz)
import Header from './UIcomponents/heder/Heder';
import Navbar1 from './UIcomponents/heder1/Heder1';
import Slider from './UIcomponents/toke/Toke';
import SimpleSlider from './UIcomponents/secgtion1/SectionSlider';
import Productmodal from './UIcomponents/Section2/Section2';
import RecommendedProducts from './UIcomponents/Recomended/Recomended';
import MalumotlarS from './UIcomponents/MalumotlarSana/MalumotlarS';
import Recommender from './UIcomponents/Recomendatsiya/Recomender';
import Comments from './UIcomponents/Comments/Comments';
import HappyCustomers from './UIcomponents/Happy Customers/Happ';
import FoteerComp from './UIcomponents/Footer-comp/Footer-comp';
import FavoritesPanel from './UIcomponents/Modals/Favorites/FavoritesPanel';
import CartPanel from './UIcomponents/Modals/CartPanel/CartPanel';
import Login from './UIcomponents/Auth/Login';
import Register from './UIcomponents/Auth/Register';
import ProtectedRoute from './UIcomponents/Auth/ProtectedRoute';
import BookSection from './AboutFolders/About/About';
import Shop from './ShopComp/ShopComp1/Shop';
import OrdersPage from './UIcomponents/Modals/OrderPage/OrdersPage';
import ContactUs from './Contact-Us/ContactUs/Contact';

import './App.css';

const App = () => {
    const auth = getAuth();
    const [user, setUser] = useState(null);

    // 📊 Ma'lumotlar state'lari
    const [products, setProducts] = useState([]);
    const [comments, setComments] = useState([]);
    const [recommendations, setRecommendations] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    // 🔎 Qidiruv state'lari
    const [searchQuery, setSearchQuery] = useState("");
    const [isSearchOpen, setIsSearchOpen] = useState(false);

    // Buyurtmalar state'i
    const [purchaseOrders, setPurchaseOrders] = useState([]); 

    // Savat va Sevimlilar state'lari
    const [favorites, setFavorites] = useState(() => {
        const saved = localStorage.getItem("favorites");
        return saved ? JSON.parse(saved) : [];
    });
    const [isFavoritesOpen, setIsFavoritesOpen] = useState(false);

    const [cart, setCart] = useState(() => {
        const saved = localStorage.getItem("cart");
        return saved ? JSON.parse(saved) : [];
    });
    const [isCartOpen, setIsCartOpen] = useState(false);


    // ------------------------------------------------------------------
    // ✅ BUYURTMANI YAKUNLASH FUNKSIYASI (Mijoz Tasdig'i)
    // ------------------------------------------------------------------
    const finalizeOrder = async (orderId, productId) => {
        if (!orderId || !productId) return;
        
        try {
            const orderRef = doc(db, "orders", orderId);

            // Buyurtma statusini "Yakunlandi" ga o'zgartirish
            await updateDoc(orderRef, {
                status: 'Yakunlandi',
                clientConfirmedAt: new Date().toISOString()
            });

            // Mijoz savatidan o'sha mahsulotni o'chirish
            // Agar CartPanel da faqat status o'zgarishi kutilsa, bu funksiyani o'chirishingiz mumkin.
            // Lekin ko'pincha mijoz tasdiqlagach savatdan chiqib ketishi kerak.
            // Agar removeFromCart funksiyasi faqat local/state ni yangilasa, savatdagi
            // mahsulotni Firestore'dan o'chirish uchun shu yerga qo'shimcha kod qo'shish kerak.
            // Hozircha sizning mantiqingizga ko'ra faqat local state o'zgartirildi:
            removeFromCart(productId); 

            toast.success("Buyurtma muvaffaqiyatli yakunlandi! Rahmat.", {
                    position: "top-right", autoClose: 3000,
            });

        } catch (error) {
            console.error("Buyurtmani yakunlashda xato:", error);
            toast.error("Buyurtmani yakunlashda xatolik yuz berdi!", {
                    position: "top-right", autoClose: 5000,
            });
        }
    };
    
    // ------------------------------------------------------------------
    // BUYURTMANI FIREBASE'GA YUBORISH FUNKSIYASI
    // ------------------------------------------------------------------
    const handleFinalBuy = async (orderData) => {
        try {
            const orderToSend = {
                ...orderData,
                userId: user ? user.uid : 'Anonim', 
                status: 'Yangi',                     
                userName: orderData.name || 'Ism kiritilmagan', 
                userPhone: orderData.phone || 'Telefon kiritilmagan',
                date: new Date().toISOString(), 
                firebaseTimestamp: new Date(), 
            };
            
            await addDoc(collection(db, "orders"), orderToSend);
            
            toast.success(`Buyurtma qabul qilindi!`, {
                position: "top-right", autoClose: 5000,
            });

        } catch (error) {
            console.error("Firestore'ga buyurtma yuborishda xato:", error);
            toast.error("Buyurtmani yuborishda xatolik yuz berdi!", {
                position: "top-right", autoClose: 5000,
            });
        }
    };


    // ------------------------------------------------------------------
    // ASOSIY SAVAT VA SEVIMLILAR FUNKSIYALARI
    // ------------------------------------------------------------------

    const toggleCart = () => setIsCartOpen(!isCartOpen);

    const addToCart = item => {
        if (!cart.find(c => c.id === item.id)) {
            setCart([...cart, item]);
            toast.success(`${item.name} savatga qo‘shildi!`, { position: "top-right", autoClose: 2500, style: { background: "white", color: "#001f4d", fontWeight: "bolder" }, progressStyle: { background: "coral" } });
        }
    };

    const removeFromCart = id => {
        setCart(cart.filter(c => c.id !== id));
        const removedItem = products.find(p => p.id === id);
        if (removedItem) {
            toast.info(`${removedItem.name} savatdan olib tashlandi!`, { position: "top-right", autoClose: 2500, style: { background: "white", color: "#001f4d", fontWeight: "bolder" }, progressStyle: { background: "coral" } });
        }
    };

    const clearCart = () => {
        setCart([]);
        toast.info("Savat tozalandi!", { position: "top-right", autoClose: 2500, style: { background: "white", color: "#001f4d", fontWeight: "bolder" }, progressStyle: { background: "coral" } });
    };

    const addToFavorites = item => {
        if (!favorites.find(f => f.id === item.id)) {
            setFavorites([...favorites, item]);
            toast.success(`${item.name} sevimlilarga qo‘shildi!`, { position: "top-right", autoClose: 2500, style: { background: "white", color: "#001f4d", fontWeight: "bolder" }, progressStyle: { background: "coral" } });
        }
    };

    const removeFromFavorites = id => {
        const removedItem = favorites.find(f => f.id === id);
        setFavorites(favorites.filter(f => f.id !== id));
        if (removedItem) {
            toast.info(`${removedItem.name} sevimlilardan olib tashlandi!`, { position: "top-right", autoClose: 2500, style: { background: "white", color: "#001f4d", fontWeight: "bolder" }, progressStyle: { background: "coral" } });
        }
    };

    const clearFavorites = () => {
        setFavorites([]);
        toast.info("Sevimlilar tozalandi!", { position: "top-right", autoClose: 2500, style: { background: "white", color: "#001f4d", fontWeight: "bolder" }, progressStyle: { background: "coral" } });
    };


    // ------------------------------------------------------------------
    // EFFECTLAR
    // ------------------------------------------------------------------

    // Buyurtmalarni real time yuklash
    useEffect(() => {
        const ordersQuery = query(
            collection(db, "orders"), 
            orderBy("firebaseTimestamp", "desc") 
        );

        const unsubscribe = onSnapshot(ordersQuery, (snapshot) => {
             const fetchedOrders = [];
             snapshot.forEach((doc) => {
                 fetchedOrders.push({
                     id: doc.id, 
                     ...doc.data()
                 });
             });
             setPurchaseOrders(fetchedOrders);
        }, (error) => {
             console.error("Buyurtmalarni o'qishda xato:", error);
        });

        return () => unsubscribe();
    }, []);

    // LocalStorage sinxronizatsiyasi
    useEffect(() => { localStorage.setItem("favorites", JSON.stringify(favorites)); }, [favorites]);
    useEffect(() => { localStorage.setItem("cart", JSON.stringify(cart)); }, [cart]);
    
    // Autentifikatsiya
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, currentUser => {
            // ... (Toast mantig'i) ...
            setUser(currentUser);
        });
        return () => unsubscribe();
    }, [auth, user]);

    // Ma'lumotlarni Firebase'dan bir marta yuklash
    useEffect(() => {
        const fetchData = async () => {
            try {
                const productsSnapshot = await getDocs(collection(db, 'products'));
                setProducts(productsSnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })));
                const commentsSnapshot = await getDocs(collection(db, 'comments'));
                setComments(commentsSnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })));
                const recommendationsSnapshot = await getDocs(collection(db, 'recommendations'));
                setRecommendations(recommendationsSnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })));
                setIsLoading(false);
            } catch (error) {
                console.error("Ma’lumotlarni olishda xato:", error);
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);


    // ------------------------------------------------------------------
    // ✅ FAOL BUYURTMA STATUSLARINI HISOBLASH (CartPanel uchun - TUZATILDI)
    // ------------------------------------------------------------------
    const activeUserOrders = purchaseOrders.filter(order => 
        // Mijozga tegishli va statusi faol bo'lsa
        user && order.userId === user.uid && 
        (
            order.status === 'Tasdiqlandi' || 
            order.status === 'Yetkazilmoqda' || // ✅ Bizning "Maxsulotni oldim" tugmasini ishga tushiruvchi status
            order.status === 'Yangi'
            // ❌ 'Yetkazildi' statusi olib tashlandi, chunki u sizning Admin statuslaringizda yo'q.
        )
    );

    

    const activeOrderStatuses = activeUserOrders.reduce((acc, order) => {
        const productId = order.productID || order.product?.id; 
        if (productId) {
            acc[productId] = { 
                status: order.status, 
                orderId: order.id 
            };
        }
        return acc;
    }, {});


    // ------------------------------------------------------------------
    // ✅ LOADER MANTIG'I
    // ------------------------------------------------------------------
    if (isLoading) return (
        <div className="loader-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', backgroundColor: 'white' }}>
            <div className="loader"></div>
        </div>
    );
    // ------------------------------------------------------------------

    const filteredProducts = products.filter(p =>
        // toLowerCase() xatosi tuzatildi
        p.name?.toLowerCase().includes(searchQuery.toLowerCase())
    );


    return (
        <div style={{ position: 'relative' }}>
            {/* 🔝 Header */}
            <Header
                setSearchQuery={setSearchQuery}
                setIsSearchOpen={setIsSearchOpen}
                favorites={favorites}
                onToggleFavoritesPanel={() => setIsFavoritesOpen(!isFavoritesOpen)}
                cartCount={cart.length}
                onToggleCart={toggleCart}
                user={user}
                setUser={setUser}
            />

            {/* 🔎 Search natijalar paneli */}
            {isSearchOpen && searchQuery.length > 0 && (
                <div className="search-results-panel">
                    {filteredProducts.length > 0 ? (
                        filteredProducts.map(item => (
                            <div key={item.id} className="search-result-item">
                                <img src={item.imageUrl} alt={item.name} className="result-img" />
                                <div className="result-info">
                                    <h4>{item.name}</h4>
                                    <p>{item.price} so'm</p>
                                </div>
                            </div>
                        ))
                    ) : (
                        <p className="no-results">Natija topilmadi...</p>
                    )}
                </div>
            )}

            <Navbar1 />

            <Routes>
                {/* Asosiy sahifa */}
                <Route path="/" element={
                    <ProtectedRoute user={user}>
                        <>
                            <Slider favorites={favorites} setFavorites={setFavorites} cart={cart} addToCart={addToCart} removeFromCart={removeFromCart} />
                            <SimpleSlider products={filteredProducts} favorites={favorites} setFavorites={setFavorites} cart={cart} addToCart={addToCart} removeFromCart={removeFromCart} />
                            <Recommender cart={cart} addToCart={addToCart} removeFromCart={removeFromCart} />
                            <Productmodal cart={cart} addToCart={addToCart} removeFromCart={removeFromCart} />
                            <RecommendedProducts cart={cart} addToCart={addToCart} removeFromCart={removeFromCart} />
                            <MalumotlarS />
                            <Comments comments={comments} />
                            <HappyCustomers />
                            <FoteerComp />
                        </>
                    </ProtectedRoute>
                } />

                {/* Shop sahifasi */}
                <Route
                    path="/shop"
                    element={
                        <Shop
                            products={filteredProducts} 
                            addToFavorites={addToFavorites}
                            addToCart={addToCart}
                            favorites={favorites} 
                            cart={cart} 
                        />
                    }
                />
                
                {/* OrdersPage uchun route qo'shildi */}
                <Route path="/orders" element={<OrdersPage orders={purchaseOrders} />} />
                
                {/* Bog'lanish sahifasi */}
                <Route
                    path="/Bog'lanish"
                    element={
                        <ContactUs
                            products={filteredProducts} 
                            addToFavorites={addToFavorites}
                            addToCart={addToCart}
                            favorites={favorites} 
                            cart={cart} 
                        />
                    }
                />

                {/* Autentifikatsiya routelari */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path='/BookSection' element={<BookSection />} />
                <Route path="*" element={<h2>404 Sahifa topilmadi</h2>} />
            </Routes>

            {/* ❤️ Sevimlilar paneli */}
            <FavoritesPanel favorites={favorites} onRemove={removeFromFavorites} onClearAll={clearFavorites} isOpen={isFavoritesOpen} onClose={() => setIsFavoritesOpen(false)} />

            {/* 🛒 CartPanel: Barcha yangi proplar uzatildi */}
            <CartPanel
                cartItems={cart}
                onRemove={removeFromCart}
                onClearAll={clearCart}
                isOpen={isCartOpen}
                onClose={() => setIsCartOpen(false)}
                onFinalBuy={handleFinalBuy} 
                activeOrderStatuses={activeOrderStatuses} 
                onFinalizeOrder={finalizeOrder} 
            />

            {/* ❗ Global Toast konteyner */}
            <ToastContainer
                autoClose={2000}
                newestOnTop={true}
                hideProgressBar={false} />
        </div>
    );
};

export default App;