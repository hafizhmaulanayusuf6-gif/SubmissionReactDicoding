import React, { createContext, useContext, useEffect, useState } from 'react';
import { isSupabaseConfigured } from '../lib/supabase';
import {
  getSession,
  onAuthStateChange,
  signIn as authSignIn,
  signOut as authSignOut,
  signUp as authSignUp,
} from '../services/authService';

const AuthContext = createContext(null);

function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const initSession = async () => {
      try {
        const result = await getSession();
        if (active) {
          setSession(result.session);
          setUser(result.user);
        }
      } catch {
        if (active) {
          setSession(null);
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    initSession();

    const unsubscribe = onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      setLoading(false);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const signIn = async (credentials) => {
    const result = await authSignIn(credentials);
    setSession(result.session);
    setUser(result.user);
    return result;
  };

  const signUp = async (credentials) => {
    const result = await authSignUp(credentials);
    if (result.session) {
      setSession(result.session);
      setUser(result.user);
    }
    return result;
  };

  const signOut = async () => {
    await authSignOut();
    setSession(null);
    setUser(null);
  };

  const value = {
    user,
    session,
    loading,
    isConfigured: isSupabaseConfigured,
    signIn,
    signUp,
    signOut,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider.');
  }
  return context;
};

export { AuthProvider, useAuth };
