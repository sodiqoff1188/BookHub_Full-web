// src/UIcomponents/Auth/Login.jsx
import React, { useState } from "react";
import { getAuth, signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, FacebookAuthProvider, OAuthProvider, RecaptchaVerifier, signInWithPhoneNumber, signOut } from "firebase/auth";
import { useNavigate, Link } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import { FaGoogle, FaFacebookF, FaApple } from "react-icons/fa";
import 'react-toastify/dist/ReactToastify.css';
import './LoginRegister.css';

const Login = () => {
  const auth = getAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [confirmationResult, setConfirmationResult] = useState(null);

  const googleProvider = new GoogleAuthProvider();

  // 🔹 Toast options
  const toastOptions = {
    position: "top-right",
    autoClose: 3000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
    style: {
      background: "white",      // oq fon
      color: "#001f4d",         // to‘q ko‘k matn
      fontWeight: "bolder",     // bold font
    },
    progressStyle: {
      background: "coral",      // pastdagi progress bar coral rangda
    },
  };

  // 🔹 Email/Password login
  const handleEmailLogin = async (e) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast.success(`${email} hisobiga kirdingiz!`, toastOptions);
      navigate("/");
    } catch (error) {
      toast.error("Login xatosi: " + error.message, toastOptions);
    }
  };

  // 🔹 Google login
  const handleGoogleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      toast.success(`${result.user.email} bilan login qilindi!`, toastOptions);
      navigate("/");
    } catch (error) {
      toast.error("Login xatosi: " + error.message, toastOptions);
    }
  };

  // 🔹 Facebook login
  const handleFacebookLogin = async () => {
    const provider = new FacebookAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      toast.success(`Facebook orqali login qilindi!`, toastOptions);
      navigate("/");
    } catch (error) {
      toast.error("Login xatosi: " + error.message, toastOptions);
    }
  };

  // 🔹 Apple login
  const handleAppleLogin = async () => {
    const provider = new OAuthProvider("apple.com");
    try {
      await signInWithPopup(auth, provider);
      toast.success(`Apple bilan login qilindi!`, toastOptions);
      navigate("/");
    } catch (error) {
      toast.error("Login xatosi: " + error.message, toastOptions);
    }
  };

  // 🔹 Phone login
  const setupRecaptcha = () => {
    if (!window.recaptchaVerifier) {
      window.recaptchaVerifier = new RecaptchaVerifier(
        'recaptcha-container',
        { size: 'invisible' },
        auth
      );
    }
  };

  const handlePhoneLogin = async () => {
    if (!phoneNumber) return toast.error("Telefon raqamini kiriting!", toastOptions);
    setupRecaptcha();
    try {
      const appVerifier = window.recaptchaVerifier;
      const result = await signInWithPhoneNumber(auth, phoneNumber, appVerifier);
      setConfirmationResult(result);
      toast.info("OTP yuborildi!", toastOptions);
    } catch (error) {
      toast.error(error.message, toastOptions);
    }
  };

  const verifyOtp = async () => {
    if (!confirmationResult) return toast.error("OTP hali yuborilmagan!", toastOptions);
    try {
      await confirmationResult.confirm(otp);
      toast.success("Telefon bilan login qilindi!", toastOptions);
      navigate("/");
    } catch (error) {
      toast.error(error.message, toastOptions);
    }
  };

  // 🔹 Logout funksiyasi
  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast.success("Hisobdan chiqildi!", toastOptions);
      navigate("/login");
    } catch (error) {
      toast.error("Logout xatosi: " + error.message, toastOptions);
    }
  };

  return (
    <div className="auth-overlay">
      <div className="auth-container">
        <h2>Login</h2>

        {/* Email/Password */}
        <form onSubmit={handleEmailLogin}>
          <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
          <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required />
          <button type="submit">Login</button>
        </form>

        <p>Yangi foydalanuvchi? <Link to="/register">Create Account</Link></p>

        <hr />

        {/* Social login */}
        <button className="social-btn google" onClick={handleGoogleLogin}><FaGoogle /> Continue with Google</button>
        <button className="social-btn facebook" onClick={handleFacebookLogin}><FaFacebookF /> Continue with Facebook</button>
        <button className="social-btn apple" onClick={handleAppleLogin}><FaApple /> Continue with Apple</button>

        <hr />

        {/* Phone login */}
        <input type="text" placeholder="+998901234567" value={phoneNumber} onChange={e => setPhoneNumber(e.target.value)} />
        <button onClick={handlePhoneLogin}>Send OTP</button>

        {confirmationResult && (
          <div className="otp-section">
            <input type="text" placeholder="OTP" value={otp} onChange={e => setOtp(e.target.value)} />
            <button onClick={verifyOtp}>Verify OTP</button>
          </div>
        )}

        <div id="recaptcha-container"></div>

        {/* Logout tugmasi */}
      </div>
    </div>
  );
};

export default Login;
