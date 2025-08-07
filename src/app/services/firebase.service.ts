import { Injectable } from '@angular/core';
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, User } from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc, collection, addDoc, query, where, orderBy, getDocs, limit } from 'firebase/firestore';
// Import the functions you need from the SDKs you need

import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBKfeXI0ztWn3HQXUIslzJVDdPAg_JnPGA",
  authDomain: "alalazz.firebaseapp.com",
  projectId: "alalazz",
  storageBucket: "alalazz.firebasestorage.app",
  messagingSenderId: "627835960535",
  appId: "1:627835960535:web:baa99c1c1f3a440934c492",
  measurementId: "G-0WM10BX86E"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

@Injectable({
  providedIn: 'root'
})
export class FirebaseService {
  private app = initializeApp(firebaseConfig);
  private auth = getAuth(this.app);
  private firestore = getFirestore(this.app);

  constructor() {}

  async login(email: string, password: string): Promise<User> {
    const userCredential = await signInWithEmailAndPassword(this.auth, email, password);
    return userCredential.user;
  }

  async signup(email: string, password: string, name: string): Promise<User> {
    const userCredential = await createUserWithEmailAndPassword(this.auth, email, password);
    
    // Save user data to Firestore
    await setDoc(doc(this.firestore, 'users', userCredential.user.uid), {
      name: name,
      email: email,
      createdAt: new Date().toISOString()
    });
    
    return userCredential.user;
  }

  async logout(): Promise<void> {
    await signOut(this.auth);
  }

  getCurrentUser(): User | null {
    return this.auth.currentUser;
  }

  async getUserData(uid: string) {
    const docRef = doc(this.firestore, 'users', uid);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? docSnap.data() : null;
  }

  // Progress tracking methods
  async saveGameSession(sessionData: any): Promise<void> {
    const user = this.getCurrentUser();
    if (!user) throw new Error('User not authenticated');

    const sessionWithUser = {
      ...sessionData,
      userId: user.uid,
      timestamp: new Date().toISOString()
    };

    await addDoc(collection(this.firestore, 'gameSessions'), sessionWithUser);
  }

  async getUserGameSessions(userId?: string): Promise<any[]> {
    const user = this.getCurrentUser();
    const targetUserId = userId || user?.uid;
    
    if (!targetUserId) throw new Error('User not authenticated');

    const q = query(
      collection(this.firestore, 'gameSessions'),
      where('userId', '==', targetUserId),
      orderBy('timestamp', 'desc'),
      limit(100)
    );

    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  }

  async saveUserProgress(progressData: any): Promise<void> {
    const user = this.getCurrentUser();
    if (!user) throw new Error('User not authenticated');

    await setDoc(doc(this.firestore, 'userProgress', user.uid), {
      ...progressData,
      lastUpdated: new Date().toISOString()
    }, { merge: true });
  }

  async getUserProgress(userId?: string): Promise<any> {
    const user = this.getCurrentUser();
    const targetUserId = userId || user?.uid;
    
    if (!targetUserId) throw new Error('User not authenticated');

    const docRef = doc(this.firestore, 'userProgress', targetUserId);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? docSnap.data() : null;
  }
}
