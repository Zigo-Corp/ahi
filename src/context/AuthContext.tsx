import { useCallback, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import {
  fetchProfile,
  getSession,
  isSupabaseConfigured,
  onAuthStateChange,
  resetPassword,
  signIn,
  signOut,
  signUp,
  updatePassword,
  updateProfile,
} from '@services/auth';
import type { Profile, ProfileInput } from '@services/auth';
import { AuthContext } from '@context/auth-context';
import { rememberDeviceOwner } from '@services/deviceOwner';

/**
 * Sesión persistente de Supabase Auth + perfil de la persona.
 * Si Supabase no está configurado, `configured` es false y la app
 * funciona en modo demo local sin romperse.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    let active = true;
    void getSession().then((initial) => {
      if (!active) return;
      setSession(initial);
      setLoading(false);
    });
    const unsubscribe = onAuthStateChange((next) => {
      setSession(next);
      setLoading(false);
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const user = session?.user ?? null;

  useEffect(() => {
    let active = true;
    if (!user) {
      setProfile(null);
      return;
    }
    void fetchProfile(user).then((loaded) => {
      if (!active) return;
      setProfile(loaded);
      // Este dispositivo queda marcado como del dueño: aunque luego
      // cierre sesión, su lista no le mostrará reservas.
      if (loaded?.username) {
        rememberDeviceOwner({ username: loaded.username, ownerId: user.id });
      }
    });
    return () => {
      active = false;
    };
    // Solo recargar el perfil cuando cambia la identidad del usuario.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const handleUpdateProfile = useCallback(
    async (input: ProfileInput) => {
      if (!user) throw new Error('No hay sesión activa.');
      await updateProfile(user.id, input);
      setProfile((current) =>
        current
          ? { ...current, ...input }
          : {
              id: user.id,
              ...input,
              createdAt: user.created_at,
              updatedAt: new Date().toISOString(),
            }
      );
    },
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        configured: isSupabaseConfigured,
        loading,
        session,
        user,
        profile,
        signUp,
        signIn,
        signOut,
        resetPassword,
        updatePassword,
        updateProfile: handleUpdateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
