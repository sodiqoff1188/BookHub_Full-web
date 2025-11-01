// AddressModal.jsx
import React, { useState } from 'react';
import { FaTimes, FaMapMarkerAlt, FaUser, FaPhone, FaCreditCard, FaTag } from 'react-icons/fa';
import './AdressModal.css'; // Stil fayli
import { toast } from 'react-toastify';

const UZBEK_REGIONS = [
    "Toshkent shahri", "Toshkent viloyati", "Samarqand viloyati",
    "Buxoro viloyati", "Farg‘ona viloyati", "Andijon viloyati",
    "Namangan viloyati", "Qashqadaryo viloyati", "Surxondaryo viloyati",
    "Xorazm viloyati", "Jizzax viloyati", "Sirdaryo viloyati",
    "Navoiy viloyati", "Qoraqalpog‘iston Respublikasi"
];

const AddressModal = ({ show, data, onClose, onConfirmBuy }) => {

    if (!show) return null;

    // State'lar: Foydalanuvchi ma'lumotlari
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [region, setRegion] = useState('');
    const [addressDetails, setAddressDetails] = useState('');
    const [promoCode, setPromoCode] = useState('');
    const [isRegionDropdownOpen, setIsRegionDropdownOpen] = useState(false);

    // To'lov turi (Talabga binoan, faqat 'Karta orqali' tanlangan holda boshlanadi)
    const [paymentMethod, setPaymentMethod] = useState('card');

    // Formani jo'natish
    const handleSubmit = (e) => {
        e.preventDefault();

        // Oddiy tekshiruv
        if (!name || !phone || !region || !addressDetails || phone.length < 9) {

            // alert("Iltimos, barcha shaxsiy va manzil ma'lumotlarini to'ldiring.");

            // 'alert' o'rniga 'toast.error' ishlatiladi
            toast.error("Iltimos, barcha shaxsiy va manzil ma'lumotlarini to'ldiring. (Telefon raqami kamida 9 raqamli bo'lishi kerak)", {
                position: "top-right", // Bildirishnoma qayerda chiqishini belgilaydi
                autoClose: 2000,       // 5 soniyadan keyin avtomatik yopiladi
                hideProgressBar: true,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
                progress: undefined,
            });

            return;
        }

        // Yakuniy ma'lumotlar obyektini shakllantirish
        const finalBuyData = {
            ...data, // product va quantity mavjud
            name,
            phone,
            region,
            address: `${region}, ${addressDetails}`, // Region va aniq manzilni birlashtiramiz
            promoCode,
            paymentMethod,
        };

        // CartPanel.jsx'ga yakuniy ma'lumotlarni yuborish
        onConfirmBuy(finalBuyData);
    };

    // Telefon raqami faqat son kiritish uchun
    const handlePhoneChange = (e) => {
        const value = e.target.value.replace(/[^0-9]/g, '');
        setPhone(value);
    };

    // Viloyatni tanlash
    const handleRegionSelect = (selectedRegion) => {
        setRegion(selectedRegion);
        setIsRegionDropdownOpen(false);
    };

    // Mahsulot narxini hisoblash
    const totalPrice = data.product.newPrice * data.quantity;


    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="address-modal-content" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Buyurtma ma'lumotlarini yakunlash</h2>
                    <button className="close-btn" onClick={onClose}><FaTimes /></button>
                </div>

                <form onSubmit={handleSubmit} className="address-form">

                    {/* 1. MAHSULOT QISQACHA MA'LUMOTI */}
                    <div className="product-summary">
                        <img src={data.product.imageUrl || data.product.image} alt={data.product.name} />
                        <div>
                            <h4>{data.product.name}</h4>
                            <p>Soni: **{data.quantity}** | Jami: ${totalPrice.toFixed(2)}**</p>
                        </div>
                    </div>

                    {/* 2. SHAXSIY MA'LUMOTLAR */}
                    <h3 className="section-title"><FaUser /> Kontakt ma'lumotlari</h3>
                    <div className="form-group">
                        <label>Ismingizni kiriting:</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Ali Valiyev"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Telefon raqam kiriting</label>
                        <input
                            type="tel"
                            value={phone}
                            onChange={handlePhoneChange}
                            placeholder="9989"
                            maxLength="12"
                            required
                        />
                    </div>

                    {/* 3. MANZIL MA'LUMOTLARI */}
                    <h3 className="section-title"><FaMapMarkerAlt /> Manzil</h3>

                    {/* Viloyatni tanlash (Ochiluvchi tugma) */}
                    <div className="form-group region-select">
                        <label>Viloyatni tanlang:</label>
                        <div
                            className="region-dropdown-toggle"
                            onClick={() => setIsRegionDropdownOpen(!isRegionDropdownOpen)}
                        >
                            {region || "Viloyatni tanlang..."}
                        </div>
                        {isRegionDropdownOpen && (
                            <ul className="region-dropdown-list">
                                {UZBEK_REGIONS.map((r) => (
                                    <li key={r} onClick={() => handleRegionSelect(r)}>
                                        {r}
                                    </li>
                                ))}
                            </ul>
                        )}
                        {/* ⚠️ Tanlov majburiy */}
                        <input type="hidden" value={region} required />
                    </div>

                    <div className="form-group">
                        <label>Aniq manzil kiriting:</label>
                        <textarea
                            value={addressDetails}
                            onChange={(e) => setAddressDetails(e.target.value)}
                            placeholder="Ko'cha, uy raqami, mo'ljal, pochta indeksi"
                            rows="3"
                            required
                        />
                    </div>

                    {/* 4. TO'LOV VA PROMOCOD */}
                    <h3 className="section-title"><FaCreditCard /> To'lov va Promokod</h3>

                    <div className="form-group payment-method-group">
                        <label>To'lov turi:</label>
                        <div className="payment-options">
                            {/* Talabga binoan, faqat karta orqali to'lov variantini qoldiramiz */}
                            <label className="payment-card-label">
                                <input
                                    type="radio"
                                    name="payment"
                                    value="card"
                                    checked={paymentMethod === 'card'}
                                    onChange={() => setPaymentMethod('card')}
                                    required
                                />
                                Plastik karta orqali (Oldindan to'lov)
                            </label>
                        </div>
                    </div>

                    <div className="form-group">
                        <label><FaTag /> Promokod (ixtiyoriy):</label>
                        <input
                            type="text"
                            value={promoCode}
                            onChange={(e) => setPromoCode(e.target.value)}
                            placeholder="Agar mavjud bo'lsa kiriting"
                        />
                    </div>

                    {/* Yakuniy tugma */}
                    <button type="submit" className="confirm-buy-btn">
                        Buyurtmani tasdiqlash (${totalPrice.toFixed(2)})
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AddressModal;