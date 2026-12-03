import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabaseClient.js';
import * as auth from '../services/authService.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!supabase) { setLoading(false); return; }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => subscription.unsubscribe();
  }, []);

  const value = useMemo(() => {
    const user = session?.user ?? null;

    // Salva o avatar e atualiza a sessão em memória para a tela refletir a troca na hora.
    const updateAvatar = async (avatarId) => {
      const updatedUser = await auth.updateAvatar(avatarId);
      setSession((current) => (current ? { ...current, user: updatedUser } : current));
    };

    return {
      session,
      user,
      loading,
      displayName: user?.user_metadata?.display_name ?? 'Jogador',
      avatar: user?.user_metadata?.avatar ?? null,
      signIn: auth.signIn,
      signUp: auth.signUp,
      signOut: auth.signOut,
      updateAvatar,
    };
  }, [session, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider');
  return ctx;
}