// src/UIcomponents/Auth/Register.jsx
import React, { useState } from "react";
import { getAuth, createUserWithEmailAndPassword, updateProfile, RecaptchaVerifier, signInWithPhoneNumber } from "firebase/auth";
import { useNavigate, Link } from "react-router-dom";
// import { toast } from "react-toastify"; // ❌ O'chirildi
import './LoginRegister.css';

const Register = () => {
  const auth = getAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [confirmationResult, setConfirmationResult] = useState(null);

  // Email/Password + Name register
  const handleRegister = (e) => {
    e.preventDefault();
    createUserWithEmailAndPassword(auth, email, password)
      .then((userCredential) => {
        // Update display name
        updateProfile(userCredential.user, { displayName: name });
        console.log("Account yaratildi!"); // ✅ Console'ga o'zgartirildi
        navigate("/login");
      })
      .catch((error) => console.error(error.message)); // ✅ Console'ga o'zgartirildi
  };

  // Phone verification
  const setupRecaptcha = () => {
    // ⚠️ Eslatma: Test uchun auth.settings.appVerificationDisabledForTesting = true; qo'shish tavsiya etiladi.
    window.recaptchaVerifier = new RecaptchaVerifier('recaptcha-container', { size: 'invisible' }, auth);
  };

  const handlePhoneRegister = () => {
    if (!phoneNumber) return console.error("Telefon raqamingizni kiriting!"); // ✅ Console'ga o'zgartirildi
    setupRecaptcha();
    const appVerifier = window.recaptchaVerifier;
    signInWithPhoneNumber(auth, phoneNumber, appVerifier)
      .then((result) => {
        setConfirmationResult(result);
        console.log("OTP yuborildi!"); // ✅ Console'ga o'zgartirildi
      })
      .catch((error) => console.error(error.message)); // ✅ Console'ga o'zgartirildi
  };

  const verifyOtp = () => {
    if (!confirmationResult) return;
    confirmationResult.confirm(otp)
      .then(() => {
        console.log("Telefon tasdiqlandi!"); // ✅ Console'ga o'zgartirildi
        navigate("/login");
      })
      .catch((error) => console.error(error.message)); // ✅ Console'ga o'zgartirildi
  };

  return (
    <div className="auth-overlay">
      <div className="auth-container">
        <h2>Create Account</h2>

        {/* Email/Password + Name */}
        <form onSubmit={handleRegister}>
          <input type="text" placeholder="Full Name" value={name} onChange={e => setName(e.target.value)} required />
          <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
          <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required />
          <button type="submit">Create Account</button>
        </form>

        <p>Allaqachon hisobingiz bormi? <Link to="/login">Login</Link></p>

        <hr />

        {/* Phone registration */}
        <input type="text" placeholder="+998901234567" value={phoneNumber} onChange={e => setPhoneNumber(e.target.value)} />
        <button onClick={handlePhoneRegister}>Send OTP</button>

        {confirmationResult && (
          <div className="otp-section">
            <input type="text" placeholder="OTP" value={otp} onChange={e => setOtp(e.target.value)} />
            <button onClick={verifyOtp}>Verify OTP</button>
          </div>
        )}

        <div id="recaptcha-container"></div>
      </div>
    </div>
  );
};

export default Register;