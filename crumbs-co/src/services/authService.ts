import { supabaseEnabled } from '@/lib/supabase';
import { supabaseAuth } from './supabase/authSupabase';
import { mockAuth } from './mock/authMock';

export type { AuthResult, SignupInput, SignupResult } from './authTypes';

/** Supabase Auth when configured (see .env.example), otherwise the localStorage mock. */
export const authService = supabaseEnabled ? supabaseAuth : mockAuth;
