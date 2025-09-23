import { useState, useEffect } from 'react';
import { useAuthStore } from '@/auth/stores/authStore';
import type { User } from '@/main/types/main.types';
import { createDefaultAvatar } from '@/main/utils/avatarUtils';

/**
 * Custom hook to read user information from localStorage and transform it
 * to the Main User format expected by the UserProfile component
 *
 * @returns User object from localStorage or null if not available
 */
export function useLocalStorageUser(): User | null {
  const [user, setUser] = useState<User | null>(null);
  const { loadUserFromStorage } = useAuthStore();

  useEffect(() => {
    const loadUser = () => {
      try {
        const safeUserInfo = loadUserFromStorage();

        if (!safeUserInfo) {
          setUser(null);
          return;
        }

        // Transform SafeUserInfo to Main User format
        const transformedUser: User = {
          id: safeUserInfo.email, // Use email as ID since pk is not available in SafeUserInfo
          name: safeUserInfo.name,
          email: safeUserInfo.email,
          avatar: createDefaultAvatar(safeUserInfo.name),
        };

        setUser(transformedUser);
      } catch (error) {
        console.warn('Failed to load user from localStorage:', error);
        setUser(null);
      }
    };

    // Load user immediately
    loadUser();

    // Listen for localStorage changes (e.g., from other tabs)
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === 'userInfo') {
        loadUser();
      }
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [loadUserFromStorage]);

  return user;
}
