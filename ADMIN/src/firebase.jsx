// Admin Panel: firebase.js (Tuzatilgan versiya)

// Firebase SDK'dan kerakli modullarni import qilish
import { initializeApp, getApps, getApp } from "firebase/app"; // getApps va getApp qo'shildi!
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAuth } from "firebase/auth";

// Firebase konfiguratsiya obyekti
const firebaseConfig = {
    apiKey: "AIzaSyBFedSbR_JB7SG-luAdT_0KlnrAoFaDACU",
    authDomain: "bookwebsite-6c50f.firebaseapp.com",
    projectId: "bookwebsite-6c50f",
    storageBucket: "bookwebsite-6c50f.firebasestorage.app",
    messagingSenderId: "660967539054",
    appId: "1:660967539054:web:da3f02e338d82ea135017f",
    measurementId: "G-9FLWBMPBJS"
};

// 🛑 MUHIM TUZATISH: initializeApp ni faqat bir marta chaqirishni ta'minlash
let app;

// Agar allaqachon ishga tushirilgan ilova mavjud bo'lmasa (getApps().length == 0)
if (!getApps().length) {
    app = initializeApp(firebaseConfig);
} else {
    // Agar mavjud bo'lsa, mavjud ilovani olamiz
    app = getApp();
}

// Firestore, Storage va Authentication xizmatlarini olish
const db = getFirestore(app);
const storage = getStorage(app);
const auth = getAuth(app);

// Bu obyektlarni boshqa fayllarda ishlatish uchun eksport qilish
export { db, storage, auth };