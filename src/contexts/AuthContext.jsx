import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext({})

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [userProfile, setUserProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [authError, setAuthError] = useState('')

  useEffect(() => {
    // Temporarily allow access without signing in
    const session = { user: { id: '123e4567-e89b-12d3-a456-426614174000', email: 'test@example.com', full_name: 'Test User' } };
    setUser(session.user);
    fetchUserProfile(session.user.id);
    setLoading(false);

    // Listen for auth changes - NEVER ASYNC callback
    const { data: { subscription } } = supabase?.auth?.onAuthStateChange(
      (event, session) => {
        if (session?.user) {
          setUser(session?.user)
          fetchUserProfile(session?.user?.id)  // Fire-and-forget, NO AWAIT
        } else {
          setUser(null)
          setUserProfile(null)
        }
        setLoading(false)
      }
    )

    return () => subscription?.unsubscribe()
  }, [])

  const fetchUserProfile = async (userId) => {
    try {
      const { data, error } = await supabase?.from('user_profiles')?.select('*')?.eq('id', userId)?.single();

      if (error) {
        console.log('Profile fetch error:', error?.message);
        return;
      }

      setUserProfile(data);
    } catch (error) {
      console.log('Profile fetch error:', error?.message);
    }
  };

  const signIn = async (email, password) => {
    try {
      setAuthError('');
      const { data, error } = await supabase?.auth?.signInWithPassword({
        email,
        password
      });

      if (error) {
        setAuthError(error?.message);
        return { success: false, error: error?.message };
      }

      return { success: true, user: data?.user };
    } catch (error) {
      if (error?.message?.includes('Failed to fetch') || 
          error?.message?.includes('AuthRetryableFetchError')) {
        setAuthError('Cannot connect to authentication service. Your Supabase project may be paused or inactive. Please check your Supabase dashboard and resume your project if needed.');
        return { success: false, error: 'Connection failed' };
      }
      
      setAuthError('Something went wrong. Please try again.');
      console.error('JavaScript error in signIn:', error);
      return { success: false, error: 'Unexpected error' };
    }
  };

  const signUp = async (email, password, userData = {}) => {
    try {
      setAuthError('');
      const { data, error } = await supabase?.auth?.signUp({
        email,
        password,
        options: {
          data: userData
        }
      });

      if (error) {
        setAuthError(error?.message);
        return { success: false, error: error?.message };
      }

      return { success: true, user: data?.user };
    } catch (error) {
      if (error?.message?.includes('Failed to fetch') || 
          error?.message?.includes('AuthRetryableFetchError')) {
        setAuthError('Cannot connect to authentication service. Your Supabase project may be paused or inactive. Please check your Supabase dashboard and resume your project if needed.');
        return { success: false, error: 'Connection failed' };
      }
      
      setAuthError('Something went wrong. Please try again.');
      console.error('JavaScript error in signUp:', error);
      return { success: false, error: 'Unexpected error' };
    }
  };

  const signOut = async () => {
    try {
      setAuthError('');
      const { error } = await supabase?.auth?.signOut();
      
      if (error) {
        setAuthError(error?.message);
        return { success: false, error: error?.message };
      }

      setUser(null);
      setUserProfile(null);
      return { success: true };
    } catch (error) {
      setAuthError('Something went wrong during sign out.');
      console.error('JavaScript error in signOut:', error);
      return { success: false, error: 'Unexpected error' };
    }
  };

  const value = {
    user,
    userProfile,
    loading,
    authError,
    signIn,
    signUp,
    signOut,
    setAuthError
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
