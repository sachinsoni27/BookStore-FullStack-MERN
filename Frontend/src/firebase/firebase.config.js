// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAyOAgKVV56XxeBwazlBhJ3lSavzUYvJmE",
  authDomain: "bookstore-e4eca.firebaseapp.com",
  projectId: "bookstore-e4eca",
  storageBucket: "bookstore-e4eca.firebasestorage.app",
  messagingSenderId: "247318866205",
  appId: "1:247318866205:web:24281e54d01885ec2a59f4",
  measurementId: "G-92END2P49G"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
export const auth = getAuth(app);