// src/firebase.jsx
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
    apiKey: "AIzaSyBFedSbR_JB7SG-luAdT_0KlnrAoFaDACU",
    authDomain: "bookwebsite-6c50f.firebaseapp.com",
    projectId: "bookwebsite-6c50f",
    storageBucket: "bookwebsite-6c50f.appspot.com",
    messagingSenderId: "660967539054",
    appId: "1:660967539054:web:da3f02e338d82ea135017f",
    measurementId: "G-9FLWBMPBJS"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const storage = getStorage(app);
const auth = getAuth(app);

export { db, storage, auth };
