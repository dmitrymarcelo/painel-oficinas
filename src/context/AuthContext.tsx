import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { SystemUser } from '../types';

export interface AuthUser {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
  role?: 'Admin' | 'Manager' | 'Viewer';
  isCustom?: boolean;
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  login: () => Promise<void>;
  loginAsUser: (systemUser: SystemUser) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if there is a custom logged in user first
    const savedUser = localStorage.getItem('fleet_monitor_custom_user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
        setLoading(false);
        return;
      } catch (e) {
        console.error("Error loading persisted custom user:", e);
      }
    }

    // Otherwise, subscribe to standard Firebase Auth changes
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser({
          uid: firebaseUser.uid,
          displayName: firebaseUser.displayName,
          email: firebaseUser.email,
          photoURL: firebaseUser.photoURL,
          role: 'Admin' // default for google user
        });
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const login = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error('Login failed', error);
    }
  };

  const loginAsUser = (systemUser: SystemUser) => {
    const customUser: AuthUser = {
      uid: systemUser.id,
      displayName: systemUser.name,
      email: systemUser.email,
      photoURL: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(systemUser.name)}&backgroundColor=0284c7`,
      role: systemUser.role,
      isCustom: true
    };
    localStorage.setItem('fleet_monitor_custom_user', JSON.stringify(customUser));
    setUser(customUser);
  };

  const logout = async () => {
    localStorage.removeItem('fleet_monitor_custom_user');
    setUser(null);
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Logout failed', error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, loginAsUser, logout }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

