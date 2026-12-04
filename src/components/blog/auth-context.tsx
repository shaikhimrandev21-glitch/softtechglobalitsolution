import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useRouter } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import { getAdminSessionFn, logoutAdmin } from '@/lib/blog/local-auth.functions';

type AdminUser = { email: string };
const AuthContext = createContext<{
  user: AdminUser | null;
  setSignedIn: (user: AdminUser) => void;
  signOut: () => Promise<void>;
}>({
  user: null,
  setSignedIn: () => {},
  signOut: async () => {},
});

export const useBlogAuth = () => useContext(AuthContext);

export function BlogAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const router = useRouter();
  const queryClient = useQueryClient();

  useEffect(() => {
    let active = true;
    void getAdminSessionFn()
      .then((result) => {
        if (active) setUser(result.user);
      })
      .catch(() => {
        if (active) setUser(null);
      });
    return () => {
      active = false;
    };
  }, []);

  function setSignedIn(nextUser: AdminUser) {
    setUser(nextUser);
    void router.invalidate();
    void queryClient.invalidateQueries();
  }

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await logoutAdmin();
    setUser(null);
    const pathname = typeof window !== 'undefined' ? window.location.pathname : '';
    const target = pathname.startsWith('/media') ? '/media' : '/blog';
    await router.navigate({ to: target, replace: true });
    await router.invalidate();
  }

  return <AuthContext.Provider value={{ user, setSignedIn, signOut }}>{children}</AuthContext.Provider>;
}
