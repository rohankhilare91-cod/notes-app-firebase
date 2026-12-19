import { initializeApp, getApps, getApp } from 'firebase/app';
import { initializeAuth, getAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: "AIzaSyDfkjqdNwAefoGBPm5PIz0hifYDZ3T7DjE",
  authDomain: "notes-app-module4.firebaseapp.com",
  projectId: "notes-app-module4",
  storageBucket: "notes-app-module4.firebasestorage.app",
  messagingSenderId: "231926466799",
  appId: "1:231926466799:web:c5c5170d1a00e8b903331a"
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// Keep the user logged in after the app is closed
let auth;
try {
  auth = initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
} catch (e) {
  auth = getAuth(app);
}

const db = getFirestore(app);

export { auth, db };
