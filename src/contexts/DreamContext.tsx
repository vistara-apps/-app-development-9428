import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';

interface Dream {
  id: string;
  userId: string;
  timestamp: string;
  title: string;
  rawText: string;
  interpretedText?: string;
  emotions: string[];
  tags: string[];
  linkedEvents: string[];
  ipfsHash?: string;
  createdAt: string;
}

interface DreamContextType {
  dreams: Dream[];
  isLoading: boolean;
  addDream: (dream: Omit<Dream, 'id' | 'userId' | 'createdAt'>) => Promise<void>;
  updateDream: (id: string, updates: Partial<Dream>) => Promise<void>;
  deleteDream: (id: string) => Promise<void>;
  refreshDreams: () => Promise<void>;
}

const DreamContext = createContext<DreamContextType | undefined>(undefined);

export function DreamProvider({ children }: { children: ReactNode }) {
  const [dreams, setDreams] = useState<Dream[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      refreshDreams();
    }
  }, [user]);

  const refreshDreams = async () => {
    if (!user) return;

    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('dreams')
        .select('*')
        .eq('userId', user.id)
        .order('timestamp', { ascending: false });

      if (error) throw error;
      setDreams(data || []);
    } catch (error) {
      console.error('Error fetching dreams:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const addDream = async (dreamData: Omit<Dream, 'id' | 'userId' | 'createdAt'>) => {
    if (!user) return;

    try {
      const newDream = {
        ...dreamData,
        userId: user.id,
      };

      const { data, error } = await supabase
        .from('dreams')
        .insert([newDream])
        .select()
        .single();

      if (error) throw error;
      setDreams(prev => [data, ...prev]);
    } catch (error) {
      console.error('Error adding dream:', error);
    }
  };

  const updateDream = async (id: string, updates: Partial<Dream>) => {
    try {
      const { data, error } = await supabase
        .from('dreams')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      setDreams(prev => prev.map(dream => dream.id === id ? data : dream));
    } catch (error) {
      console.error('Error updating dream:', error);
    }
  };

  const deleteDream = async (id: string) => {
    try {
      const { error } = await supabase
        .from('dreams')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setDreams(prev => prev.filter(dream => dream.id !== id));
    } catch (error) {
      console.error('Error deleting dream:', error);
    }
  };

  return (
    <DreamContext.Provider value={{
      dreams,
      isLoading,
      addDream,
      updateDream,
      deleteDream,
      refreshDreams,
    }}>
      {children}
    </DreamContext.Provider>
  );
}

export const useDream = () => {
  const context = useContext(DreamContext);
  if (!context) {
    throw new Error('useDream must be used within DreamProvider');
  }
  return context;
};