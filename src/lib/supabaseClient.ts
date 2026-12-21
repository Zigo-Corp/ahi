import { createClient } from '@supabase/supabase-js';
import type { SupabaseClient } from '@supabase/supabase-js';

/**
 * Cliente de Supabase — proyecto NUEVO y exclusivo de Ahí
 * (no reutilizar el proyecto de Zigo Ride).
 *
 * Si faltan VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY la app sigue
 * compilando y funcionando en modo demo local; las pantallas de
 * auth muestran el aviso de configuración pendiente. Ningún
 * componente debe importar este cliente directamente: siempre a
 * través de src/services/* o del AuthContext.
 */
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(
  supabaseUrl?.trim() && supabaseAnonKey?.trim()
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl as string, supabaseAnonKey as string, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;
