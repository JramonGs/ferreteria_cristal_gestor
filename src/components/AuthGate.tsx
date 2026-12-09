import { useEffect, useState, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { LoginView } from './LoginView';
import { isSupabaseConfigured, supabase } from '../services/supabase';

interface AuthGateProps {
  children: ReactNode;
}

export function AuthGate({ children }: AuthGateProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [signOutError, setSignOutError] = useState('');

  useEffect(() => {
    if (!supabase) return;
    let active = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setUser(session?.user ?? null);
      setIsLoading(false);
    });

    void supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) setErrorMessage(error.message);
        setUser(data.session?.user ?? null);
        setIsLoading(false);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'No se pudo restaurar la sesión.'
        );
        setIsLoading(false);
      });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  if (!isSupabaseConfigured || !supabase) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F3F5F7] p-6 text-[#172033]">
        <section className="max-w-xl rounded-xl border border-[#E5E7EB] bg-white p-8">
          <h1 className="text-xl font-bold">Configura Supabase Auth</h1>
          <p className="mt-2 text-sm text-[#64748B]">
            Define VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en .env.local.
            Consulta la sección Supabase del README.
          </p>
        </section>
      </main>
    );
  }

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F3F5F7] text-sm text-[#64748B]">
        Restaurando sesión...
      </main>
    );
  }

  if (!user) {
    return (
      <div>
        {errorMessage && (
          <p
            className="mx-auto mt-4 max-w-md rounded-lg bg-[#C83E4D]/10 p-3 text-sm text-[#A52A38]"
            role="alert"
          >
            No se pudo restaurar la sesión: {errorMessage}
          </p>
        )}
        <LoginView />
      </div>
    );
  }

  const handleSignOut = async () => {
    if (!supabase) return;
    setSignOutError('');
    try {
      const { error } = await supabase.auth.signOut();
      if (error) setSignOutError(error.message);
    } catch (error: unknown) {
      setSignOutError(
        error instanceof Error ? error.message : 'Error inesperado.'
      );
    }
  };

  return (
    <>
      <div className="flex items-center justify-end gap-3 border-b border-[#E5E7EB] bg-white px-4 py-2 text-xs text-[#64748B] sm:px-6 lg:px-8">
        <span>{user.email}</span>
        <button
          type="button"
          onClick={() => void handleSignOut()}
          className="font-semibold text-[#1D5D8F] hover:underline"
        >
          Cerrar sesión
        </button>
      </div>
      {signOutError && (
        <p className="bg-[#C83E4D]/10 px-4 py-2 text-sm text-[#A52A38]" role="alert">
          No se pudo cerrar sesión: {signOutError}
        </p>
      )}
      {children}
    </>
  );
}
