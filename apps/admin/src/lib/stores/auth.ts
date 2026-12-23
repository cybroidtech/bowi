/* eslint-disable @typescript-eslint/no-explicit-any */
import { writable } from 'svelte/store';
import { account } from '$lib/appwrite';
import type { Models } from 'appwrite';

interface AuthState {
  user: Models.User<Models.Preferences> | null;
  loading: boolean;
  error: string | null;
}

const NOT_ADMIN = 'This account does not have admin access.';

/** The signed-in user if it carries the admin label; otherwise ends the session. */
async function adminUser() {
  const user = await account.get();
  if (user.labels?.includes('admin')) return user;
  await account.deleteSession('current');
  throw new Error(NOT_ADMIN);
}

const createAuthStore = () => {
  const { subscribe, set, update } = writable<AuthState>({
    user: null,
    loading: true,
    error: null
  });

  return {
    subscribe,
    set,
    update,

    // Initialize auth state
    async init() {
      try {
        update((state) => ({ ...state, loading: true, error: null }));
        const user = await adminUser();
        set({ user, loading: false, error: null });
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (error) {
        set({ user: null, loading: false, error: null });
      }
    },

    // Sign in
    async signIn(email: string, password: string) {
      try {
        update((state) => ({ ...state, loading: true, error: null }));
        await account.createEmailPasswordSession(email, password);
        const user = await adminUser();
        set({ user, loading: false, error: null });
        return { success: true };
      } catch (error: any) {
        const errorMessage = error?.message || 'Failed to sign in';
        set({ user: null, loading: false, error: errorMessage });
        return { success: false, error: errorMessage };
      }
    },

    // Sign out
    async signOut() {
      try {
        update((state) => ({ ...state, loading: true, error: null }));
        await account.deleteSession('current');
        set({ user: null, loading: false, error: null });
        return { success: true };
      } catch (error: any) {
        const errorMessage = error?.message || 'Failed to sign out';
        set({ user: null, loading: false, error: errorMessage });
        return { success: false, error: errorMessage };
      }
    },

    // Clear error
    clearError() {
      update((state) => ({ ...state, error: null }));
    }
  };
};

export const authStore = createAuthStore();
