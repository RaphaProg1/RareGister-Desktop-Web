"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { User } from "@raregister/supabase/client";
import type { Profile } from "@raregister/shared";
import { createAuthService } from "@raregister/supabase/auth";
import type { AuthResult } from "@raregister/supabase/auth";
import { supabase } from "./supabase";

export const authService = createAuthService(supabase);

export interface SignUpForm {
  displayName: string;
  username: string;
  email: string;
  password: string;
}

interface AuthContextValue {
  user: User | null;
  profile: Profile | null;
  isLoading: boolean;
  signUp(form: SignUpForm): Promise<AuthResult>;
  signIn(email: string, password: string): Promise<AuthResult>;
  signOut(): Promise<void>;
  resetPassword(email: string): Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const booted = useRef(false);

  const loadProfile = useCallback(async (userId: string) => {
    const { data } = await supabase.from("profiles").select("*").eq("id", userId).single();
    setProfile(data ?? null);
  }, []);

  useEffect(() => {
    let active = true;
    const unsubscribe = authService.onAuthStateChange((next) => {
      if (!active) return;
      setUser(next);
      if (!booted.current) {
        booted.current = true;
        setIsLoading(false);
      }
      if (next) {
        void loadProfile(next.id);
      } else {
        setProfile(null);
      }
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, [loadProfile]);

  const signUp = useCallback((form: SignUpForm) => authService.signUp(form), []);
  const signIn = useCallback((email: string, password: string) => authService.signIn({ email, password }), []);
  const signOut = useCallback(() => authService.signOut(), []);
  const resetPassword = useCallback((email: string) => authService.resetPassword(email), []);

  const value = useMemo(
    () => ({ user, profile, isLoading, signUp, signIn, signOut, resetPassword }),
    [user, profile, isLoading, signUp, signIn, signOut, resetPassword],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (ctx == null) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
