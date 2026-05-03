import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { auth } from '../lib/firebase';

interface AuthContextType {
  user: User | null;
  isGuest: boolean;
  loading: boolean;
  setGuestMode: (val: boolean) => void;
}

const AuthContext = createContext<AuthContextType>({ 
  user: null, 
  isGuest: false, 
  loading: true, 
  setGuestMode: () => {} 
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (authUser) => {
      setUser(authUser);
      if (authUser) setIsGuest(false);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const setGuestMode = (val: boolean) => {
    setIsGuest(val);
    if (val) setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isGuest, loading, setGuestMode }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
