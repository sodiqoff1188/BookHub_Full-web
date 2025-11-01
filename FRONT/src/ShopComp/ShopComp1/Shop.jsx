// src/components/Shop.jsx

import React, { useState, useEffect } from 'react';
// Ikonkalar to'g'ri import qilingan
import { CiHeart } from "react-icons/ci";
import { FaHeart } from "react-icons/fa";

// db import yo'lini loyihangizga qarab to'g'rilang
import { db } from '../../firebase'; 
import { collection, getDocs } from 'firebase/firestore';
import './Shop.css'; // Stil faylini import qilamiz

// Sevimlilar va Savat funksiyalarini prop sifatida qabul qilamiz
const Shop = ({ addToFavorites, addToCart, favorites, cart }) => { 
    
    // Ma'lumotlarni mustaqil yuklash mantiqi
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const productsCollectionRef = collection(db, 'products');
                const productSnapshot = await getDocs(productsCollectionRef);
                
                const productsList = productSnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));
                
                setProducts(productsList);
                setLoading(false);
            } catch (err) {
                console.error("Mahsulotlarni yuklashda xato:", err);
                setError("Mahsulotlar yuklanmadi. Iltimos, keyinroq urinib ko'ring.");
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    // Mahsulot sevimlilarga qo'shilganmi yoki yo'qmi tekshirish
    const isFavorite = (productId) => {
        // Agar favorites mavjud bo'lmasa, false qaytaradi
        return favorites?.some(fav => fav.id === productId); 
    };

    // --- Renderlash shartlari ---

    if (loading) {
        return <div className="loading-message">Mahsulotlar yuklanmoqda...</div>;
    }

    if (error) {
        return <div className="error-message">Xato: {error}</div>;
    }

    if (products.length === 0) {
        return <div className="no-products-message">Hozirda sotuvda mahsulotlar mavjud emas.</div>;
    }

    // --- Asosiy Komponent RENDERI ---

    return (
        <div className="shop-container">
            <h1>Bizning Do'konimiz </h1> {/* Ikonka qaytarildi */}
            <p>Barcha mahsulotlarni bu yerda topishingiz mumkin.</p>
            
            <div className="products-list">
                {products.map((product) => (
                    <div 
                        key={product.id} 
                        className="product-card"
                    >
                        {/* 🖼️ Rasm qismi (eng tepada) */}
                        {product.imageUrl && (
                            <div className="product-image-container">
                                <img 
                                    src={product.imageUrl} 
                                    alt={product.name || 'Mahsulot rasmi'} 
                                    className="product-image" 
                                />
                            </div>
                        )}
                        
                        {/* ℹ️ Ma'lumot qismi */}
                        <div className="product-info">
                            <h3>{product.name || 'Nomsiz mahsulot'}</h3>
                            <p className="product-price">Narxi: ${product.price ? product.price.toFixed(2) : 'N/A'}</p>
                        </div>
                        
                        {/* 🛒 Tugmalar qismi (eng pastda) */}
                        <div className="product-actions-group"> 
                            
                            {/* Savatga qo'shish tugmasi (Katta) */}
                            <button 
                                className="add-to-cart-btn" 
                                onClick={() => addToCart(product)}
                            >
                                Savatga qo'shish
                            </button>
                            
                            {/* Sevimlilar tugmasi (Kichik, yurakcha) */}
                            <button
                                className={`favorite-btn-in-card ${isFavorite(product.id) ? 'active' : ''}`}
                                onClick={() => addToFavorites(product)}
                                aria-label="Sevimlilarga qo'shish"
                            >
                                {/* 💖 YANGILASH: Ikonkalarni to'g'ri render qilish */}
                                {isFavorite(product.id) ? <FaHeart /> : <CiHeart />}
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Shop;