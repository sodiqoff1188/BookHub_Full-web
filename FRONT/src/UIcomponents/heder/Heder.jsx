// Header.jsx
import React, { useState, useEffect } from 'react';
import { FaHeart, FaRegHeart, FaShoppingCart } from 'react-icons/fa';
import { GiSpellBook } from "react-icons/gi";
import { getAuth, signOut, updateProfile } from "firebase/auth";
import { getStorage, ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
// doc, setDoc, getDoc, db importlari qoldirildi, lekin bio uchun ishlatilmaydi
import { doc, setDoc } from "firebase/firestore";
import { db } from '../../firebase';
import 'react-toastify/dist/ReactToastify.css';
import { toast, ToastContainer } from "react-toastify";
import { BsCart3 } from "react-icons/bs";
import SearchComponent from './SearchComponent';
import './Heder.css';

const Header = ({ setSearchQuery, setIsSearchOpen, favorites, onToggleFavoritesPanel, cartCount, onToggleCart, user, setUser, removeFromFavorites, clearFavorites }) => {
  const auth = getAuth();
  const storage = getStorage();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState(user?.displayName || "");
  // 🚫 bio state olib tashlandi
  const [photo, setPhoto] = useState(user?.photoURL || "");


  const toastOptions = {
    position: "top-right",
    autoClose: 3000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
    style: {
      background: "white",
      color: "#001f4d",
      fontWeight: "bolder"
    },
    progressStyle: {
      background: "coral"
    }
  };

  useEffect(() => {
    // user o'zgarganda ism va rasmni yangilash
    if (user) {
      setFullName(user.displayName || "");
      setPhoto(user.photoURL || "");
      // 🚫 Bio'ni yuklash mantiqi olib tashlandi
    } else {
      setFullName("");
      setPhoto("");
      // 🚫 setBio("") olib tashlandi
    }
  }, [user]);


  const handleSignOut = () => {
    signOut(auth)
      .then(() => {
        toast.success("Hisobdan chiqildi!", toastOptions);
        setIsProfileOpen(false);
        setUser(null);
      })
      .catch(err => { console.error("Xatolik yuz berdi:", err); });
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const storageRef = ref(storage, `profile_images/${auth.currentUser.uid}/${file.name}`);
    const uploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on('state_changed',
      () => { },
      (error) => { console.error("Rasm yuklashda xatolik:", error); },
      () => {
        getDownloadURL(uploadTask.snapshot.ref).then((url) => {
          setPhoto(url);
          console.log("Rasm tayyor! Saqlashni unutmang.");
        });
      }
    );
  };

  const handleSaveProfile = async () => {
    if (!fullName.trim()) return console.error("Ism bo'sh bo'lishi mumkin emas!");

    try {
      await updateProfile(auth.currentUser, { displayName: fullName, photoURL: photo });
      // 🚫 Bio ni Firestore'da saqlash olib tashlandi

      // ✅ App.jsx dagi global user state ni yangilash (bio'siz)
      setUser({ ...user, displayName: fullName, photoURL: photo });

      console.log("Profil yangilandi!");
      setIsEditing(false);
    } catch (err) {
      console.error("Xatolik yuz berdi:", err);
    }
  };

  // ✅ Sevimlilar paneli uchun toast
  const handleRemoveFavorite = (item) => {
    removeFromFavorites(item.id);
    toast.info(`${item.name} sevimlilardan olib tashlandi!`, toastOptions);
  };

  const handleClearFavorites = () => {
    clearFavorites();
    toast.info("Sevimlilar tozalandi!", toastOptions);
  };

  return (
    <>
      <header className="header">
        <div className="hader">
          <div className="header-logo-book">
            <GiSpellBook className='logo-book' />
            <div className="logo-text">
              <h2><span>Kitob</span>Hub</h2>
              <p><span id='p-span'>Telefoningizda</span> Ham Kitoblar Yashaydi</p>
            </div>
          </div>
        </div>

        <div className="search-bar">
          <SearchComponent setSearchQuery={setSearchQuery} setIsSearchOpen={setIsSearchOpen} />
        </div>

        <div className="icons">
          <div className="favorite-icon" onClick={onToggleFavoritesPanel}>
            {favorites.length > 0 ? <FaHeart className="active-heart" /> : <FaRegHeart className="empty-heart" />}
            {favorites.length > 0 && <span className="favorites-count">{favorites.length}</span>}
          </div>

          <div className="icon_cart-icon" onClick={onToggleCart} style={{ position: 'relative', cursor: 'pointer' }}>
            {cartCount > 0
              ? <FaShoppingCart className='active-cart' />
              : <BsCart3 className="empyt-cart" />
            }
            {cartCount > 0 && <span className="cart-count-badge">{cartCount}</span>}
          </div>

          {user ? (
            <img src={photo || "https://randomuser.me/api/portraits/men/32.jpg"} alt="profile" className="profile" onClick={() => setIsProfileOpen(true)} style={{ cursor: 'pointer' }} />
          ) : <div className="not-logged">👤</div>}
        </div>
      </header>

      {isProfileOpen && (
        <div className="overlay" onClick={() => { setIsProfileOpen(false); setIsEditing(false); }}>
          <div className="profile-modal" onClick={e => e.stopPropagation()}>
            {!isEditing ? (
              <>
                <h3>Profil</h3>
                {/* 🎯 Rasm va Ma'lumotlar uchun konteyner (Ism yonma-yon) */}
                <div className="profile-info-container">
                  {/* Rasm */}
                  <img
                    src={photo || "https://randomuser.me/api/portraits/men/32.jpg"}
                    alt="profile"
                    className="modal-profile-pic"
                  />

                  {/* Ism qismi */}
                  <div className="name-bio-section">
                    <h4>{fullName}</h4>
                    {/* 🚫 Bio ko'rinishi olib tashlandi */}
                  </div>
                </div>

                <button className="modal-btn" onClick={() => setIsEditing(true)}>Profilni tahrirlash</button>
                <button className="modal-btn" onClick={handleSignOut}>Hisobdan chiqish</button>
                <button className="modal-btn" onClick={() => setIsProfileOpen(false)}>Bekor qilish</button>
              </>
            ) : (
              <>
                <h3>Profilni tahrirlash</h3>
                <div className="edit-section">
                  <label>Full Name:</label>
                  <input type="text" value={fullName} onChange={e => setFullName(e.target.value)} />

                  {/* 🚫 Bio tahrirlash maydoni olib tashlandi */}

                  <label>Profil Rasm URL:</label>
                  <input type="text" value={photo} onChange={e => setPhoto(e.target.value)} placeholder="Rasm URL kiriting..." />
                  <label>Yoki Rasm tanlang:</label>
                  <input type="file" accept="image/*" onChange={handlePhotoChange} />
                  <button className="modal-btn" onClick={handleSaveProfile}>Saqlash</button>
                  <button className="modal-btn" onClick={() => setIsEditing(false)}>Bekor qilish</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

    </>
  );
};

export default Header;