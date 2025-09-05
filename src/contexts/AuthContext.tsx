import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAccount } from 'wagmi';
import { supabase } from '../lib/supabase';
import { getFarcasterUserFromAddress } from '../lib/farcaster';

interface User {
  id: string;
  fid?: string;
  address: string;
  onboarded: boolean;
  subscriptionStatus: 'free' | 'premium';
  createdAt: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  updateUser: (updates: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { address, isConnected } = useAccount();

  useEffect(() => {
    if (isConnected && address) {
      initializeUser(address);
    } else {
      setUser(null);
      setIsLoading(false);
    }
  }, [isConnected, address]);

  const initializeUser = async (userAddress: string) => {
    try {
      setIsLoading(true);
      
      // Check if user exists
      const { data: existingUser, error } = await supabase
        .from('users')
        .select('*')
        .eq('address', userAddress.toLowerCase())
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      if (existingUser) {
        setUser(existingUser);
      } else {
        // Try to get Farcaster profile
        let fid: string | undefined;
        try {
          const farcasterProfile = await getFarcasterUserFromAddress(userAddress);
          if (farcasterProfile) {
            fid = farcasterProfile.fid.toString();
          }
        } catch (error) {
          console.log('No Farcaster profile found for address:', userAddress);
        }

        // Create new user
        const newUser = {
          address: userAddress.toLowerCase(),
          fid,
          onboarded: false,
          subscriptionStatus: 'free' as const,
        };

        const { data: createdUser, error: createError } = await supabase
          .from('users')
          .insert([newUser])
          .select()
          .single();

        if (createError) throw createError;
        setUser(createdUser);
      }
    } catch (error) {
      console.error('Error initializing user:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateUser = async (updates: Partial<User>) => {
    if (!user) return;

    try {
      const { data: updatedUser, error } = await supabase
        .from('users')
        .update(updates)
        .eq('id', user.id)
        .select()
        .single();

      if (error) throw error;
      setUser(updatedUser);
    } catch (error) {
      console.error('Error updating user:', error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
