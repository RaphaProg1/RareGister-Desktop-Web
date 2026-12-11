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
import { createSupabaseClient } from "@raregister/supabase/client";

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
  const authServiceRef = useRef<ReturnType<typeof createAuthService> | null>(null);
  const supabaseRef = useRef<ReturnType<typeof createSupabaseClient> | null>(null);

  useEffect(() => {
    // Initialize supabase client and auth service only on client side
    supabaseRef.current = createSupabaseClient();
    authServiceRef.current = createAuthService(supabaseRef.current);

    let active = true;
    booted.current = true;
    setIsLoading(false);

    // Check for existing session on mount
    authServiceRef.current!.getUser().then((user) => {
      if (!active) return;
      setUser(user);
      if (user) {
        void loadProfile(user.id);
      } else {
        setProfile(null);
      }
    }).catch(() => {
      // If getUser fails (e.g., invalid credentials or network), just continue
      if (!active) return;
      setProfile(null);
    });

    const unsubscribe = authServiceRef.current!.onAuthStateChange((next, _event) => {
      if (!active) return;
      setUser(next);
      setProfile(null);
      if (next) {
        void loadProfile(next.id);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const loadProfile = useCallback(async (userId: string) => {
    if (!supabaseRef.current) return;
    const { data } = await supabaseRef.current.from("profiles").select("*").eq("id", userId).single();
    setProfile(data ?? null);
  }, []);

  const signUp = useCallback((form: SignUpForm) => authServiceRef.current!.signUp(form), []);
  const signIn = useCallback((email: string, password: string) => authServiceRef.current!.signIn({ email, password }), []);
  const signOut = useCallback(() => authServiceRef.current!.signOut(), []);
  const resetPassword = useCallback((email: string) => authServiceRef.current!.resetPassword(email), []);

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