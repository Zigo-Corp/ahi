import type { Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '@lib/supabaseClient';
import { RESERVED_USERNAMES } from '@constants/routes';
import type { Privacy } from '@services/wishlist';

export { isSupabaseConfigured };

export interface Profile {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  bio: string;
  /** Fecha ISO yyyy-mm-dd o null. Nunca se expone completa en público. */
  birthday: string | null;
  interests: string;
  privacy: Privacy;
  createdAt: string;
  updatedAt: string;
}

export interface ProfileInput {
  username: string;
  displayName: string;
  avatarUrl: string | null;
  bio: string;
  birthday: string | null;
  interests: string;
  privacy: Privacy;
}

/** Usuario válido: 3-30, minúsculas, números, punto y guión bajo. */
export function normalizeUsername(value: string): string {
  return value.trim().toLowerCase().replace(/^@/, '');
}
export function usernameError(value: string): string | null {
  const u = normalizeUsername(value);
  if (!/^[a-z0-9][a-z0-9._]{2,29}$/.test(u)) {
    return 'Tu usuario debe tener 3 a 30 caracteres: letras minúsculas, números, punto o guión bajo.';
  }
  if ((RESERVED_USERNAMES as readonly string[]).includes(u)) {
    return 'Ese usuario está reservado por ahí.com. Elige otro.';
  }
  return null;
}

export async function isUsernameAvailable(username: string): Promise<boolean> {
  if (!supabase) return true;
  const { data, error } = await supabase.rpc('username_available', {
    p_username: normalizeUsername(username),
  });
  if (error) return true; // la unicidad real la impone la base de datos
  return Boolean(data);
}

export const AUTH_NOT_CONFIGURED_MESSAGE =
  'El registro todavía no está conectado: falta configurar el proyecto de Supabase de Ahí (VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY). La portada y el modo demo siguen disponibles.';

function requireClient() {
  if (!supabase) throw new Error(AUTH_NOT_CONFIGURED_MESSAGE);
  return supabase;
}

/** Traduce errores frecuentes de Supabase Auth a español claro. */
export function authErrorMessage(error: unknown): string {
  const message =
    error instanceof Error ? error.message : 'Algo salió mal. Inténtalo de nuevo.';
  const lower = message.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'Correo o contraseña incorrectos. Revisa tus datos e inténtalo de nuevo.';
  }
  if (lower.includes('user already registered')) {
    return 'Ese correo ya tiene una cuenta. Prueba ingresar en vez de registrarte.';
  }
  if (lower.includes('password should be at least')) {
    return 'La contraseña es demasiado corta. Usa al menos 8 caracteres.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Tu correo aún no está confirmado. Revisa tu bandeja de entrada y toca el enlace que te enviamos.';
  }
  if (lower.includes('profiles_username') || lower.includes('duplicate key') || lower.includes('username')) {
    return 'Ese usuario ya está en uso. Elige otro nombre de usuario.';
  }
  if (lower.includes('rate limit') || lower.includes('too many')) {
    return 'Demasiados intentos seguidos. Espera unos minutos e inténtalo de nuevo.';
  }
  return message;
}

export async function getSession(): Promise<Session | null> {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session;
}

export function onAuthStateChange(
  callback: (session: Session | null) => void
): () => void {
  if (!supabase) return () => undefined;
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session);
  });
  return () => data.subscription.unsubscribe();
}

export async function signUp(
  displayName: string,
  username: string,
  email: string,
  password: string
): Promise<{ needsEmailConfirmation: boolean }> {
  const client = requireClient();
  const { data, error } = await client.auth.signUp({
    email,
    password,
    options: {
      data: { display_name: displayName, username: normalizeUsername(username) },
      emailRedirectTo: `${window.location.origin}/ingresar`,
    },
  });
  if (error) throw error;
  return { needsEmailConfirmation: !data.session };
}

export async function signIn(email: string, password: string): Promise<void> {
  const client = requireClient();
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error) throw error;
}

export async function signOut(): Promise<void> {
  const client = requireClient();
  const { error } = await client.auth.signOut();
  if (error) throw error;
}

export async function resetPassword(email: string): Promise<void> {
  const client = requireClient();
  const { error } = await client.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/nueva-contrasena`,
  });
  if (error) throw error;
}

export async function updatePassword(password: string): Promise<void> {
  const client = requireClient();
  const { error } = await client.auth.updateUser({ password });
  if (error) throw error;
}

export async function fetchProfile(user: User): Promise<Profile> {
  const fallback: Profile = {
    id: user.id,
    username:
      (user.user_metadata?.username as string | undefined) ??
      user.email?.split('@')[0] ??
      'mi-usuario',
    displayName:
      (user.user_metadata?.display_name as string | undefined) ??
      user.email?.split('@')[0] ??
      'Mi perfil',
    avatarUrl: (user.user_metadata?.avatar_url as string | undefined) ?? null,
    bio: '',
    birthday: null,
    interests: '',
    privacy: 'link',
    createdAt: user.created_at,
    updatedAt: user.created_at,
  };
  if (!supabase) return fallback;
  const { data, error } = await supabase
    .from('profiles')
    .select('id, username, display_name, avatar_url, bio, birthday, interests, privacy, created_at, updated_at')
    .eq('id', user.id)
    .maybeSingle();
  if (error || !data) return fallback;
  return {
    id: data.id as string,
    username: (data.username as string) || fallback.username,
    displayName: (data.display_name as string) || fallback.displayName,
    avatarUrl: (data.avatar_url as string | null) ?? null,
    bio: (data.bio as string) ?? '',
    birthday: (data.birthday as string | null) ?? null,
    interests: (data.interests as string) ?? '',
    privacy: (data.privacy as Privacy) ?? 'link',
    createdAt: data.created_at as string,
    updatedAt: data.updated_at as string,
  };
}

export async function updateProfile(
  userId: string,
  input: ProfileInput
): Promise<void> {
  const client = requireClient();
  const { error } = await client
    .from('profiles')
    .update({
      username: normalizeUsername(input.username),
      display_name: input.displayName,
      avatar_url: input.avatarUrl,
      bio: input.bio,
      birthday: input.birthday,
      interests: input.interests,
      privacy: input.privacy,
    })
    .eq('id', userId);
  if (error) throw error;
  await client.auth.updateUser({
    data: {
      display_name: input.displayName,
      username: normalizeUsername(input.username),
      avatar_url: input.avatarUrl,
    },
  });
}
