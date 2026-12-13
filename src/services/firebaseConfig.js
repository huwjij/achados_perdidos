import { initializeApp, getApp, getApps } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import {
  initializeAuth,
  getAuth,
  getReactNativePersistence,
} from 'firebase/auth';

import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: 'AIzaSyA6Ag0-iCfjzxcVLH1B0z8dPZJpIjqZ7zA',
  authDomain: 'achados-perdidos-2f00e.firebaseapp.com',
  projectId: 'achados-perdidos-2f00e',
  storageBucket: 'achados-perdidos-2f00e.firebasestorage.app',
  messagingSenderId: '271583502966',
  appId: '1:271583502966:web:44a87f84bb5d77a401b557',
};

const app = getApps().length > 0
  ? getApp()
  : initializeApp(firebaseConfig);

export const db = getFirestore(app);

let auth;

try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
} catch (erro) {
  auth = getAuth(app);
}

export { auth };


