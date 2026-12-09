import { type SupabaseClient, type User } from './client';

// Both the desktop and web apps sign users into the same Supabase backend.
// On signup the Postgres trigger creates the `profiles` row from the auth
// metadata, so we forward `username` + `display_name` the way the mobile app does.
const EMAIL_CONFIRMATION_URL = 'https://raregister.netlify.app/auth/callback';
const RESET_PASSWORD_URL = 'https://raregister.netlify.app/reset-password';

export interface SignUpInput {
  displayName: string;
  username: string;
  email: string;
  password: string;
}

export interface SignInInput {
  email: string;
  password: string;
}

export type AuthResult =
  | { ok: true; user: User; requiresEmailConfirmation: boolean }
  | { ok: false; error: string };

export function friendlyAuthError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes('invalid login')) return 'E-mail ou senha incorretos.';
  if (m.includes('already registered')) return 'Este e-mail já está cadastrado.';
  if (m.includes('duplicate') && m.includes('username')) return 'Esse nome de usuário já está em uso.';
  if (m.includes('database error') || m.includes('saving new user') || m.includes('profiles'))
    return 'O cadastro chegou, mas o perfil não foi criado no banco. Tente novamente.';
  if (m.includes('email') || m.includes('mail') || m.includes('smtp'))
    return 'Não foi possível enviar o e-mail. Verifique o endereço.';
  if (m.includes('network') || m.includes('connection'))
    return 'Não foi possível conectar ao Supabase. Confira sua internet.';
  return message;
}

export interface AuthService {
  readonly client: SupabaseClient;
  signUp(input: SignUpInput): Promise<AuthResult>;
  signIn(input: SignInInput): Promise<AuthResult>;
  signOut(): Promise<void>;
  resetPassword(email: string): Promise<void>;
  getUser(): Promise<User | null>;
  onAuthStateChange(handler: (user: User | null, event: string) => void): () => void;
}

export function createAuthService(client: SupabaseClient): AuthService {
  return {
    client,

    async signUp({ displayName, username, email, password }) {
      try {
        const { data, error } = await client.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: EMAIL_CONFIRMATION_URL,
            data: {
              display_name: displayName.trim(),
              username: username.trim().toLowerCase(),
            },
          },
        });
        if (error) return { ok: false, error: friendlyAuthError(error.message) };
        const user = data.user;
        if (!user) return { ok: false, error: friendlyAuthError('Não foi possível criar o usuário.') };
        // No session yet when the provider requires email confirmation.
        const requiresEmailConfirmation =
          data.session == null || user.email_confirmed_at == null;
        return { ok: true, user, requiresEmailConfirmation };
      } catch (err) {
        return { ok: false, error: friendlyAuthError((err as Error).message) };
      }
    },

    async signIn({ email, password }) {
      try {
        const { data, error } = await client.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) return { ok: false, error: friendlyAuthError(error.message) };
        const user = data.user;
        if (!user) return { ok: false, error: friendlyAuthError('Não foi possível entrar.') };
        return { ok: true, user, requiresEmailConfirmation: false };
      } catch (err) {
        return { ok: false, error: friendlyAuthError((err as Error).message) };
      }
    },

    async signOut() {
      await client.auth.signOut();
    },

    async resetPassword(email) {
      const { error } = await client.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: RESET_PASSWORD_URL,
      });
      if (error) throw new Error(friendlyAuthError(error.message));
    },

    async getUser() {
      const { data } = await client.auth.getUser();
      return data.user;
    },

    onAuthStateChange(handler) {
      const { data } = client.auth.onAuthStateChange((event, session) => {
        handler(session?.user ?? null, event as string);
      });
      return () => data.subscription.unsubscribe();
    },
  };
}
