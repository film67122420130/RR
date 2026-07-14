/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { createClient } from '@supabase/supabase-js';
import { FidoUser } from '../types';

const SUPABASE_URL = (import.meta as any).env?.VITE_SUPABASE_URL || 'https://innhhqwzrroipdcwarvf.supabase.co';
const SUPABASE_ANON_KEY = (import.meta as any).env?.VITE_SUPABASE_PUBLISHABLE_KEY || (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || 'sb_publishable_KayJmnPAAv945RFpYTzQzw_1hFeCg9f';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export const SupabaseService = {
  /**
   * Sync a registered user to Supabase
   */
  async syncUserToSupabase(user: FidoUser): Promise<{ success: boolean; error?: string }> {
    try {
      const payload = {
        username: user.username,
        firstname: user.firstname,
        lastname: user.lastname,
        phone: user.phone,
        credential_id: user.credentialId,
        public_key: user.publicKey,
        sign_count: user.signCount,
        created_at: user.createdAt
      };

      // Try inserting into the 'users' table
      const { error } = await supabase
        .from('users')
        .upsert(payload, { onConflict: 'username' });

      if (error) {
        console.warn('Supabase sync warning (will fallback to LocalStorage):', error);
        return { success: false, error: error.message };
      }

      return { success: true };
    } catch (err: any) {
      console.warn('Supabase sync error (using LocalStorage fallback):', err);
      return { success: false, error: err.message || String(err) };
    }
  },

  /**
   * Fetch a user from Supabase by username
   */
  async fetchUserFromSupabase(username: string): Promise<FidoUser | null> {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('username', username.toLowerCase().trim())
        .maybeSingle();

      if (error || !data) {
        return null;
      }

      // Map back to our FidoUser TypeScript model (handling snake_case or camelCase)
      return {
        username: data.username,
        firstname: data.firstname,
        lastname: data.lastname,
        phone: data.phone,
        credentialId: data.credential_id || data.credentialId,
        publicKey: data.public_key || data.publicKey,
        signCount: typeof data.sign_count === 'number' ? data.sign_count : (data.signCount || 0),
        createdAt: data.created_at || data.createdAt || new Date().toISOString()
      };
    } catch (err) {
      console.warn('Supabase fetch error (continuing with LocalStorage):', err);
      return null;
    }
  },

  /**
   * Update sign count in Supabase
   */
  async updateSignCount(username: string, signCount: number): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('users')
        .update({
          sign_count: signCount
        })
        .eq('username', username.toLowerCase().trim());

      return !error;
    } catch (err) {
      console.warn('Supabase update sign count error:', err);
      return false;
    }
  }
};
