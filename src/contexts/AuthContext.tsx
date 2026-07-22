'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';

import type { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase/supabase';
import type { Profile } from '@/types';

import { can as checkPermission } from '@/auth/can';
import type { Permission } from '@/auth/permissions';

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  loading: boolean;

  signIn: (
    email: string,
    password: string
  ) => Promise<string | null>;

  signOut: () => Promise<void>;

  refreshProfile: () => Promise<void>;

  can: (permission: Permission) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [user, setUser] = useState<User | null>(null);

  const [session, setSession] =
    useState<Session | null>(null);

  const [profile, setProfile] =
    useState<Profile | null>(null);

  const [loading, setLoading] = useState(true);

async function fetchProfile(userId: string) {
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (!data) {
    setProfile(null);
    return;
  }

  // Compte désactivé
  if (data.status === "inactive") {
    await supabase.auth.signOut();

    setUser(null);
    setSession(null);
    setProfile(null);

    window.location.href =
      "/login?error=account_disabled";

    return;
  }

  setProfile(data);
}

  useEffect(() => {
    async function initialize() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      setSession(session);
      setUser(session?.user ?? null);

      if (session?.user) {
        await fetchProfile(session.user.id);
      }

      setLoading(false);
    }

    initialize();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        setSession(session);
        setUser(session?.user ?? null);

        if (session?.user) {
          await fetchProfile(session.user.id);
        } else {
          setProfile(null);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

async function signIn(
  email: string,
  password: string
): Promise<string | null> {

  const { data, error } =
    await supabase.auth.signInWithPassword({
      email,
      password,
    });

    console.log("LOGIN DATA:", data);
    console.log("LOGIN ERROR:", error);

    const session = await supabase.auth.getSession();
    console.log("CLIENT SESSION:", session.data.session);

  if (error) {
    return error.message;
  }

  // const { data: profile } = await supabase
  //   .from("profiles")
  //   .select("status")
  //   .eq("id", data.user.id)
  //   .single();

  // if (!profile) {
  //   await supabase.auth.signOut();
  //   return "Votre profil est introuvable.";
  // }

  // if (profile.status === "inactive") {

  //   await supabase.auth.signOut();

  //   return "Votre compte a été désactivé. Veuillez contacter un administrateur.";

  // }

  return null;
}

  async function signOut() {
    await supabase.auth.signOut();
    window.location.href = '/login';
  }

  async function refreshProfile() {
    if (!user) return;

    await fetchProfile(user.id);
  }

  function can(permission: Permission): boolean {
    if (!profile) {
      return false;
    }

    if (profile.status !== 'active') {
      return false;
    }

    return checkPermission(profile.role, permission);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        loading,
        signIn,
        signOut,
        refreshProfile,
        can,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth must be used within AuthProvider'
    );
  }

  return context;
}