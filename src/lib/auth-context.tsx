import type { Session } from '@supabase/supabase-js';
import { router } from 'expo-router';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { registerForPushNotifications } from '@/lib/push-notifications';
import { isDemo } from '@/lib/demo-client';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

type AuthContextValue = {
  session: Session | null;
  loading: boolean;
  signInWithPassword: (email: string, password: string) => Promise<{ error: string | null }>;
  signUpWithPassword: (
    email: string,
    password: string,
    fullName: string,
    inviteCode: string
  ) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session && !isDemo) registerForPushNotifications(session.user.id);
    // Only re-run when the signed-in user actually changes — `session`
    // itself gets a new object reference on every token refresh.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user.id]);

  async function signInWithPassword(email: string, password: string) {
    if (!isSupabaseConfigured) {
      return { error: 'Backend not connected yet. See setup steps.' };
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error?.message ?? null };
  }

  async function signUpWithPassword(email: string, password: string, fullName: string, inviteCode: string) {
    if (!isSupabaseConfigured) {
      return { error: 'Backend not connected yet. See setup steps.' };
    }

    const trimmedCode = inviteCode.trim();
    const { data: codeValid, error: codeCheckError } = await supabase.rpc('is_invite_code_valid', {
      code_to_check: trimmedCode,
    });
    if (codeCheckError) return { error: codeCheckError.message };
    if (!codeValid) return { error: "That invite code isn't valid." };

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName, invite_code: trimmedCode } },
    });
    return { error: error?.message ?? null };
  }

  async function signOut() {
    if (!isSupabaseConfigured) return;
    if (isDemo) {
      // The demo has no accounts: signing out (or deleting) just resets it.
      window.location.reload();
      return;
    }
    await supabase.auth.signOut();
    router.replace('/sign-in');
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        loading,
        signInWithPassword,
        signUpWithPassword,
        signOut,
      }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
