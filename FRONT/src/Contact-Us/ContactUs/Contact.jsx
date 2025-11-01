import React, { useState, useRef } from "react";
import { FaMapMarkerAlt, FaPhoneAlt, FaEnvelope, FaClock } from "react-icons/fa";
import "./ContactUs.css";

// O'zbekistonning asosiy shaharlari
const cities = [
  "Toshkent", "Samarqand", "Buxoro", "Xiva", "Qarshi",
  "Andijon", "Farg'ona", "Urganch", "Namangan", "Navoiy",
  "Termiz", "Jizzax", "Nukus", "Guliston"
];

// 🔹 Avto-complete input
const CityAutocompleteField = ({ id, label, placeholder, value, setValue, error }) => {
  const [suggestions, setSuggestions] = useState([]);
  const inputRef = useRef(null);

  const handleChange = (e) => {
    const inputValue = e.target.value;
    setValue(inputValue);
    setSuggestions(
      inputValue.length > 1
        ? cities.filter((city) =>
            city.toLowerCase().includes(inputValue.toLowerCase())
          )
        : []
    );
  };

  const handleSelect = (city) => {
    setValue(city);
    setSuggestions([]);
    if (inputRef.current) inputRef.current.focus();
  };

  return (
    <div className="form-group">
      <label htmlFor={id} className="label">{label}</label>
      <input
        type="text"
        id={id}
        name={id}
        value={value}
        onChange={handleChange}
        ref={inputRef}
        className={`input ${error ? "input-error" : ""}`}
        placeholder={placeholder}
      />
      {error && <p className="error-text">{error}</p>}

      {suggestions.length > 0 && (
        <ul className="suggestions">
          {suggestions.map((city) => (
            <li
              key={city}
              onClick={() => handleSelect(city)}
              className="suggestion-item"
            >
              {city}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

// 🔹 Bitta input field
const InputField = ({ id, name, label, type, placeholder, value, onChange, error }) => (
  <div className="form-group">
    <label htmlFor={id} className="label">{label}</label>
    <input
      type={type}
      id={id}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className={`input ${error ? "input-error" : ""}`}
    />
    {error && <p className="error-text">{error}</p>}
  </div>
);

// 🔹 Contact info bloklari
const ContactInfoItem = ({ icon: Icon, title, details, isAddress = false, cities = [] }) => (
  <div className="info-item">
    <div className="icon"><Icon /></div>
    <div>
      <h3 className="info-title">{title}</h3>
      {isAddress ? (
        <ul className="address-list">
          {cities.map((city, i) => (
            <li key={i}>{city}, O'zbekiston</li>
          ))}
        </ul>
      ) : (
        <p>{details}</p>
      )}
    </div>
  </div>
);

// 🔹 ContactUs Component
const ContactUs = () => {
  const [formData, setFormData] = useState({
    name: "", email: "", phone: "", address: "", message: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Telefon raqamni faqat raqam + "+" belgisi bilan cheklaymiz
    if (name === "phone") {
      const regex = /^[0-9+ ]*$/;
      if (!regex.test(value)) return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.phone) {
      alert("Iltimos, barcha majburiy maydonlarni to‘ldiring!");
      return;
    }
    console.log("Form yuborildi:", formData);
    alert("Xabaringiz yuborildi!");
  };

  return (
    <div className="container">
      <h1 className="title">Biz bilan bog'lanish</h1>
      <p className="subtitle">Savol, taklif yoki hamkorlik uchun formani to‘ldiring.</p>

      <div className="contact-wrapper">
        {/* Chap taraf - aloqa ma'lumotlari */}
        <div className="contact-info">
          <h2 className="section-title">Aloqa Ma'lumotlari</h2>
          <ContactInfoItem icon={FaMapMarkerAlt} title="Manzil" isAddress cities={cities.slice(0, 4)} />
          <ContactInfoItem icon={FaPhoneAlt} title="Telefon" details="+998 71 200 00 00" />
          <ContactInfoItem icon={FaEnvelope} title="Email" details="aloqa@bookland.uz" />
          <ContactInfoItem icon={FaClock} title="Ish vaqti" details="Dush - Shan: 9:00 - 18:00" />
        </div>

        {/* O'ng taraf - forma */}
        <div className="contact-form">
          <form onSubmit={handleSubmit}>
            <InputField id="name" name="name" label="Ismingiz" type="text" placeholder="To‘liq ismingiz" value={formData.name} onChange={handleChange} />
            <InputField id="email" name="email" label="Email" type="email" placeholder="namuna@domen.com" value={formData.email} onChange={handleChange} />
            <InputField id="phone" name="phone" label="Telefon" type="tel" placeholder="+998 90 123 45 67" value={formData.phone} onChange={handleChange} />
            <CityAutocompleteField id="address" label="Manzil" placeholder="Shaharni yozing..." value={formData.address} setValue={(val) => setFormData((prev) => ({ ...prev, address: val }))} />
            <div className="form-group">
              <label className="label">Xabaringiz</label>
              <textarea
                name="message"
                className="textarea"
                placeholder="Xabar matni..."
                value={formData.message}
                onChange={handleChange}
              />
            </div>
            <button type="submit" className="btn">Yuborish</button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ContactUs;
