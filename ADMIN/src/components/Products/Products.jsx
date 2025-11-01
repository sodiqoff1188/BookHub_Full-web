// src/pages/Products.jsx
import React, { useState, useEffect } from 'react';
import { db } from '../../firebase';
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from 'firebase/firestore';
import './Products.css';

// ----------------------------------------------------
// Custom Confirm Modal Komponenti (Shu faylga qo'shildi)
// ----------------------------------------------------
const ConfirmModal = ({ show, message, onConfirm, onCancel }) => {
  if (!show) {
    return null;
  }

  // Bu stilni o'zining CSS fayliga o'tkazishingiz kerak
  // Hozircha oddiy stil beramiz
  const modalStyle = {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2000,
  };

  const dialogStyle = {
    backgroundColor: '#333',
    color: 'white',
    padding: '20px',
    borderRadius: '8px',
    maxWidth: '350px',
    boxShadow: '0 4px 10px rgba(0, 0, 0, 0.5)',
  };

  const footerStyle = {
    display: 'flex',
    justifyContent: 'flex-end',
    marginTop: '20px',
    gap: '10px',
  };

  return (
    <div className="custom-confirm-modal-backdrop" style={modalStyle}>
      <div className="custom-confirm-modal-dialog" style={dialogStyle}>
        <p style={{ marginBottom: '20px' }}>{message}</p>
        <div style={footerStyle}>
          <button 
            className="delete-modal-button secondary-button" 
            onClick={onCancel}
            style={{ padding: '8px 15px', border: 'none', borderRadius: '4px', cursor: 'pointer', backgroundColor: '#555', color: 'white' }}
          >
            Отмена
          </button>
          <button 
            className="delete-modal-button primary-button" 
            onClick={onConfirm}
            style={{ padding: '8px 15px', border: 'none', borderRadius: '4px', cursor: 'pointer', backgroundColor: '#dc3545', color: 'white' }}
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
};
// ----------------------------------------------------

const Products = () => {
  const [products, setProducts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentProduct, setCurrentProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // YANGI STATE'LAR (O'chirish modalini boshqarish uchun)
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [productIdToDelete, setProductIdToDelete] = useState(null); 
  // ----------------------------------------------------------------

  const [formData, setFormData] = useState({
    name: '',
    category: '',
    rating: '',
    oldPrice: '',
    newPrice: '',
    discount: '',
    description: '',
    imageUrl: '',
  });

  const productsCollectionRef = collection(db, 'products');

  const getProducts = async () => {
    setLoading(true);
    try {
      const data = await getDocs(productsCollectionRef);
      setProducts(data.docs.map((doc) => ({ ...doc.data(), id: doc.id })));
      setError(null);
    } catch (err) {
      console.error("Mahsulotlar yuklanmadi. Xato:", err);
      setError("Mahsulotlar yuklanmadi. Iltimos, keyinroq urinib ko'ring.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getProducts();
  }, []);

  const handleOpenModal = (product = null) => {
    setIsEditing(!!product);
    setCurrentProduct(product);
    if (product) {
      setFormData({
        name: product.name,
        category: product.category,
        rating: product.rating,
        oldPrice: product.oldPrice,
        newPrice: product.newPrice,
        discount: product.discount,
        description: product.description,
        imageUrl: product.imageUrl,
      });
    } else {
      clearForm();
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    clearForm();
    setCurrentProduct(null);
  };

  const clearForm = () => {
    setFormData({
      name: '',
      category: '',
      rating: '',
      oldPrice: '',
      newPrice: '',
      discount: '',
      description: '',
      imageUrl: '',
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      const productData = {
        name: formData.name,
        category: formData.category,
        rating: Number(formData.rating),
        oldPrice: Number(formData.oldPrice),
        newPrice: Number(formData.newPrice),
        discount: Number(formData.discount),
        description: formData.description,
        imageUrl: formData.imageUrl,
        createdAt: serverTimestamp(),
      };
      await addDoc(productsCollectionRef, productData);
      getProducts();
      handleCloseModal();
    } catch (err) {
      console.error("Mahsulot qo'shishda xatolik yuz berdi:", err);
      setError("Mahsulot qo'shishda xatolik yuz berdi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      const productDoc = doc(db, 'products', currentProduct.id);
      const newFields = {
        name: formData.name,
        category: formData.category,
        rating: Number(formData.rating),
        oldPrice: Number(formData.oldPrice),
        newPrice: Number(formData.newPrice),
        discount: Number(formData.discount),
        description: formData.description,
        imageUrl: formData.imageUrl,
      };
      await updateDoc(productDoc, newFields);
      getProducts();
      handleCloseModal();
    } catch (err) {
      console.error("Mahsulotni yangilashda xatolik yuz berdi:", err);
      setError("Mahsulotni yangilashda xatolik yuz berdi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // ----------------------------------------------------
  // O'chirish logikasini yangilash
  // ----------------------------------------------------

  // 1. DELETE tugmasi bosilganda
  const handleDeleteClick = (id) => {
    setProductIdToDelete(id); // O'chiriladigan IDni saqlash
    setShowConfirmModal(true); // Tasdiqlash modalini ko'rsatish
  };

  // 2. Modalda 'OK' bosilganda
  const handleConfirmDelete = async () => {
    if (!productIdToDelete) return; // Himoya uchun

    try {
      await deleteDoc(doc(db, 'products', productIdToDelete));
      getProducts(); // Ro'yxatni yangilash
      setError(null);
    } catch (err) {
      console.error("Mahsulotni o'chirishda xatolik yuz berdi:", err);
      setError("Mahsulotni o'chirishda xatolik yuz berdi.");
    } finally {
      // O'chirish tugallangach, modalni yopish va IDni tozalash
      setShowConfirmModal(false);
      setProductIdToDelete(null);
    }
  };

  // 3. Modalda 'Otmena' bosilganda
  const handleCancelDelete = () => {
    // Shunchaki modalni yopish
    setShowConfirmModal(false);
    setProductIdToDelete(null); // IDni tozalash
  };

  // `handleDelete` funksiyasini yangilash (asl `window.confirm` o'rniga `handleDeleteClick` chaqiriladi)
  const handleDelete = (id) => {
    handleDeleteClick(id); 
  };
  // ----------------------------------------------------

  if (loading) {
    return <div className="loading">Mahsulotlar yuklanmoqda...</div>;
  }

  return (
    <div className="products-container">
      {/*... Qolgan JSX qismi o'zgarishsiz qoladi ...*/}
      
      <div className="products-header">
        <h1>Mahsulotlar</h1>
        <button className="add-button" onClick={() => handleOpenModal()}>
          + Mahsulot qo'shish
        </button>
      </div>
      {error && <div className="error-message">{error}</div>}

      <div className="products-list">
        {products.length === 0 ? (
          <p className="no-products">Hozircha mahsulotlar mavjud emas.</p>
        ) : (
          <table className="products-table">
            <thead>
              <tr>
                <th>Rasm</th>
                <th>Nomi</th>
                <th>Narxi</th>
                <th>Kategoriya</th>
                <th>Reyting</th>
                <th>Chegirma</th>
                <th>Harakatlar</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>
                    <img src={product.imageUrl} alt={product.name} className="product-image" />
                  </td>
                  <td>{product.name}</td>
                  <td>
                    <span className="old-price">${product.oldPrice}</span>{' '}
                    <span className="new-price">${product.newPrice}</span>
                  </td>
                  <td>{product.category}</td>
                  <td>{product.rating} ★</td>
                  <td>{product.discount}%</td>
                  <td className="actions-cell">
                    <button className="edit-button" onClick={() => handleOpenModal(product)}>
                      Tahrirlash
                    </button>
                    {/* BU YERDA handleDelete yangi funksiyani chaqiradi */}
                    <button className="delete-button" onClick={() => handleDelete(product.id)}>
                      O'chirish
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Qo'shish/Tahrirlash Modali */}
      {showModal && (
        <div className="modal-overlay">
          {/* ... Modal ichidagi formalar ... */}
          <div className="modal">
            <div className="modal-header">
              <h2>{isEditing ? 'Mahsulotni tahrirlash' : "Yangi mahsulot qo'shish"}</h2>
              <button className="close-button" onClick={handleCloseModal}>
                &times;
              </button>
            </div>
            <form onSubmit={isEditing ? handleUpdate : handleSubmit}>
              {/*... Barcha form group'lar shu yerda ...*/}
              <div className="form-group">
                <label>Nomi:</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Kategoriya:</label>
                <input
                  type="text"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Reyting (1-5):</label>
                <input
                  type="number"
                  name="rating"
                  step="0.1"
                  value={formData.rating}
                  onChange={handleChange}
                  min="1"
                  max="5"
                  required
                />
              </div>
              <div className="form-group">
                <label>Eski narxi ($):</label>
                <input
                  type="number"
                  name="oldPrice"
                  step="0.01"
                  value={formData.oldPrice}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Yangi narxi ($):</label>
                <input
                  type="number"
                  name="newPrice"
                  step="0.01"
                  value={formData.newPrice}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Chegirma (%):</label>
                <input
                  type="number"
                  name="discount"
                  value={formData.discount}
                  onChange={handleChange}
                  min="0"
                  max="100"
                />
              </div>
              <div className="form-group">
                <label>Tavsif:</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  required
                ></textarea>
              </div>
              <div className="form-group">
                <label>Rasm URL manzilini kiriting:</label>
                <input
                  type="text"
                  name="imageUrl"
                  value={formData.imageUrl}
                  onChange={handleChange}
                  required
                />
                {formData.imageUrl && (
                  <img src={formData.imageUrl} alt="Kiritilgan rasm" className="current-image" />
                )}
              </div>
              
              <button type="submit" className="submit-button" disabled={isSubmitting}>
                {isSubmitting ? 'Yuklanmoqda...' : isEditing ? 'Yangilash' : "Qo'shish"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* YANGI O'CHIRISHNI TASDIQLASH MODALI */}
      {/* ---------------------------------------------------- */}
      <ConfirmModal
        show={showConfirmModal}
        message="Haqiqatan ham bu mahsulotni o'chirmoqchimisiz?"
        onConfirm={handleConfirmDelete} // 'OK' bosilganda o'chirishni boshlaydi
        onCancel={handleCancelDelete} // 'Otmena' bosilganda modalni yopadi
      />

    </div>
  );
};

export default Products;    