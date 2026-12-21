import { createContext } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import type { Profile, ProfileInput } from '@services/auth';

export interface AuthContextValue {
  configured: boolean;
  loading: boolean;
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  signUp: (
    displayName: string,
    username: string,
    email: string,
    password: string
  ) => Promise<{ needsEmailConfirmation: boolean }>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updatePassword: (password: string) => Promise<void>;
  updateProfile: (input: ProfileInput) => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
