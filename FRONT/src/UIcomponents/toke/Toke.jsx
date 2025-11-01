import React, { useState, useEffect } from 'react';
import { db } from '../../firebase';
import { collection, getDocs } from 'firebase/firestore';
import Slider from "react-slick";
import './toke.css';
import { FaHeart } from 'react-icons/fa';
import { CiHeart } from "react-icons/ci";
import { toast } from "react-toastify"; // ⚡ toast import

function ProductList({ favorites = [], setFavorites }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // 🔄 Firebase'dan mahsulotlarni olish
  useEffect(() => {
    const getProducts = async () => {
      try {
        const productsCollectionRef = collection(db, 'products');
        const querySnapshot = await getDocs(productsCollectionRef);

        const loadedProducts = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));

        setProducts(loadedProducts);
      } catch (error) {
        console.error("❌ Ma'lumotlarni o'qishda xato:", error);
        toast.error("Mahsulotlarni yuklashda xato yuz berdi!");
      } finally {
        setLoading(false);
      }
    };

    getProducts();
  }, []);

  // ⏳ Loading holati
  if (loading) {
    return <div className="loading-state"></div>;
  }

  // 🎛️ Slider sozlamalari
  const settings = {
    dots: false,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    arrows: true,
    autoplay: true,
    autoplaySpeed: 3000,
  };

  // ❤️ Sevimlilarga qo'shish / olib tashlash + toast
  const toggleFavorite = (product) => {
    if (!setFavorites || typeof setFavorites !== "function") return;

    const exists = favorites?.some(fav => fav.id === product.id);
    let updatedFavorites;

    if (exists) {
      updatedFavorites = favorites.filter(fav => fav.id !== product.id);
      toast.info(`${product.name} sevimlilardan olib tashlandi!`);
    } else {
      updatedFavorites = [...favorites, product];
      toast.success(`${product.name} sevimlilarga qo‘shildi!`);
    }

    setFavorites(updatedFavorites);
    localStorage.setItem("favorites", JSON.stringify(updatedFavorites));
  };

  return (
    <div className="product-slider-wrapper">
      {products.length > 0 ? (
        <Slider {...settings}>
          {products.map(product => (
            <div key={product.id} className="single-product-slide">
              {/* 🔹 Chap qism */}
              <div className="slide-details-section">
                <h1 className="slide-title">{product.name}</h1>
                <div className="slide-price-wrapper">
                  <span className="slide-current-price">${product.newPrice}</span>
                  {product.originalPrice && (
                    <span className="slide-original-price">${product.originalPrice}</span>
                  )}
                </div>
                <div className="slide-buttons">
                  <button className="slide-details-button">Tafsilotlarni qarang</button>
                  
                  {/* ❤️ Sevimlilarga qo‘shish tugmasi */}
                  <button 
                    className="slide-fav-button"
                    onClick={() => toggleFavorite(product)}
                  >
                    {favorites?.some(fav => fav.id === product.id)
                      ? <> <FaHeart className='FaHeart'/> Sevimlilardan olib tashlash </>
                      : <> <CiHeart className='FaHeart-border'/> Sevimlilarga qo‘shish </>}
                  </button>
                </div>
              </div>

              {/* 🔹 O‘ng qism: Rasm */}
              <div className="slide-image-section">
                <div className="slide-image-circle">
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="slide-image"
                  />
                </div>
              </div>
            </div>
          ))}
        </Slider>
      ) : (
        <p className="no-products">📚 Hozircha mahsulotlar yo'q.</p>
      )}
    </div>
  );
}

export default ProductList;
