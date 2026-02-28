import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAHHKp7oftCIvmObkeTgQspwQYBium-3rQ",
  authDomain: "studio-8017413000-ee4a4.firebaseapp.com",
  projectId: "studio-8017413000-ee4a4",
  storageBucket: "studio-8017413000-ee4a4.firebasestorage.app",
  messagingSenderId: "999528118185",
  appId: "1:999528118185:web:27901210c0b184bcadf6b8"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
