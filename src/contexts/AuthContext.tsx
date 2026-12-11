import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from 'react';
import { supabase } from '../lib/supabase';
import { getSavedSession } from '../lib/session';
import type { User, Session } from '@supabase/supabase-js';
import type { Profile, ProfileUpdate } from '../types/database';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  signUp: (
    email: string,
    password: string,
    displayName: string
  ) => Promise<{ error: string | null }>;
  signIn: (
    email: string,
    password: string
  ) => Promise<{ error: string | null }>;
  signInWithGoogle: () => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: string | null }>;
  refreshProfile: () => Promise<void>;
  updateProfile: (
    updates: ProfileUpdate
  ) => Promise<{ error: string | null }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const savedSession = getSavedSession();
  const [user, setUser] = useState<User | null>(savedSession?.user ?? null);
  const [session, setSession] = useState<Session | null>(savedSession);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(!savedSession);

  const fetchProfile = useCallback(async (userId: string) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, display_name, learning_language, track_id, onboarding_done, streak_days, last_active_date, total_xp, created_at')
      .eq('id', userId)
      .single();
    if (error || !data) {
      console.error('Không tải được hồ sơ:', error);
      setProfile(null);
      return;
    }
    setProfile(data);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (user) await fetchProfile(user.id);
  }, [user, fetchProfile]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setSession(session);
        setUser(session.user);
        fetchProfile(session.user.id);
      } else {
        setSession(null);
        setUser(null);
        setProfile(null);
      }
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchProfile(session.user.id);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [fetchProfile]);

  const signUp = async (
    email: string,
    password: string,
    displayName: string
  ) => {
    // Kiểm tra tên hiển thị trùng
    const { data: available } = await supabase.rpc('is_display_name_available', {
      name: displayName,
    });
    if (available === false) {
      return { error: 'Tên hiển thị đã được sử dụng' };
    }

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: displayName },
      },
    });
    return { error: error?.message ?? null };
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { error: error?.message ?? null };
  };

  const signInWithGoogle = async () => {
    // ponytail: uses electronAPI.startGoogleAuth loopback; fallback to web OAuth redirect if in browser.
    const isElectron = !!(window as any).electronAPI?.startGoogleAuth;
    if (isElectron) {
      try {
        const res = await (window as any).electronAPI.startGoogleAuth();
        if (res?.access_token && res?.refresh_token) {
          const { error } = await supabase.auth.setSession({
            access_token: res.access_token,
            refresh_token: res.refresh_token,
          });
          if (error) return { error: error.message };
        } else if (res?.code) {
          const { error } = await supabase.auth.exchangeCodeForSession(res.code);
          if (error) return { error: error.message };
        } else if (res?.error) {
          return { error: res.errorDescription || res.error_description || res.error };
        } else {
          return { error: 'Không nhận được thông tin đăng nhập từ Google.' };
        }
        return { error: null };
      } catch (err: any) {
        return { error: err.message || 'Lỗi khi đăng nhập bằng Google' };
      }
    }

    // Trên web, redirect bình thường
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    });
    return { error: error?.message ?? null };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    localStorage.removeItem('codenest-auth');
    setUser(null);
    setSession(null);
    setProfile(null);
  };

  const resetPassword = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/#/reset-password`,
    });
    return { error: error?.message ?? null };
  };

  const updateProfile = async (updates: ProfileUpdate) => {
    if (!user) return { error: 'Chưa đăng nhập' };

    if (updates.display_name) {
      const { data: available } = await supabase.rpc(
        'is_display_name_available',
        { name: updates.display_name }
      );
      if (available === false) {
        return { error: 'Tên hiển thị đã được sử dụng' };
      }
    }

    const { error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id);
    if (!error) await fetchProfile(user.id);
    return { error: error?.message ?? null };
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        loading,
        signUp,
        signIn,
        signInWithGoogle,
        signOut,
        resetPassword,
        refreshProfile,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth phải dùng trong AuthProvider');
  return ctx;
}
