import { useState, type FormEvent } from 'react';
import { supabase } from '../services/supabase';

export function LoginView() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage('');
    if (!supabase) {
      setErrorMessage('Supabase no está configurado para este entorno.');
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) throw error;
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'No fue posible iniciar sesión.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F3F5F7] p-6 text-[#172033]">
      <section className="w-full max-w-md rounded-xl border border-[#E5E7EB] bg-white p-8 shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg bg-[#F6C445] font-extrabold text-[#071426]">
          FC
        </div>
        <h1 className="mt-4 text-center text-xl font-bold">
          Ferretería Cristal
        </h1>
        <p className="mt-1 text-center text-sm text-[#64748B]">
          Inicia sesión para acceder al punto de venta
        </p>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <label className="block text-sm font-medium">
            Correo electrónico
            <input
              autoComplete="username"
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2.5 font-normal outline-none focus:border-[#1D5D8F] focus:ring-2 focus:ring-[#1D5D8F]/20"
            />
          </label>
          <label className="block text-sm font-medium">
            Contraseña
            <input
              autoComplete="current-password"
              type="password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2.5 font-normal outline-none focus:border-[#1D5D8F] focus:ring-2 focus:ring-[#1D5D8F]/20"
            />
          </label>

          {errorMessage && (
            <p
              role="alert"
              className="rounded-lg bg-[#C83E4D]/10 p-3 text-sm text-[#A52A38]"
            >
              {errorMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-[#0B1F3A] px-4 py-3 text-sm font-semibold text-white hover:bg-[#143A63] disabled:cursor-wait disabled:opacity-60"
          >
            {isSubmitting ? 'Validando...' : 'Iniciar sesión'}
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-[#64748B]">
          Las cuentas se administran desde Supabase Authentication.
        </p>
      </section>
    </main>
  );
}
