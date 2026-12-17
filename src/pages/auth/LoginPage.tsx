import { useState, type FormEvent } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Field';
import { Notice } from '@/components/ui/Notice';
import { authSessionKey, useAuthSession, type AuthSession } from '@/services/auth';
import { useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import http from '@/services/http';

export function LoginPage() {
  const auth = useAuthSession();
  const queries = useQueryClient();
  const { state } = useLocation();
  const from = state?.from;
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState('');

  if (auth.data?.username)
    return (
      <Navigate to={typeof from === 'string' && /^\/(?![\\/])/.test(from) ? from : '/'} replace />
    );

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!auth.isSuccess || pending) return;
    setMessage('');
    setPending(true);
    try {
      const { data } = await http.post<AuthSession>('/auth/login', { username, password });
      await queries.cancelQueries({ queryKey: authSessionKey });
      queries.setQueryData(authSessionKey, data);
    } catch (error) {
      const status = isAxiosError(error) ? error.response?.status : undefined;
      setMessage(
        status === 401
          ? 'Check your username and password and try again.'
          : status === 429
            ? 'Too many sign-in attempts. Try again in a few minutes.'
            : 'Could not sign in. Please try again.',
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="grid min-h-dvh place-items-center bg-canvas px-4 py-8">
      <Card padding="lg" className="w-full max-w-sm space-y-5 border-2 border-divider">
        <header>
          <p className="mb-2 font-bold text-accent">LingoMe</p>
          <h1 className="text-3xl font-bold tracking-tight">Sign in</h1>
        </header>
        {auth.isError && (
          <Notice state="error" onRetry={() => void auth.refetch()}>
            Could not check your session.
          </Notice>
        )}
        <form onSubmit={signIn} className="space-y-4">
          <label className="block space-y-1 text-sm font-semibold">
            Username
            <Input
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              required
              disabled={!auth.isSuccess || pending}
              value={username}
              onChange={(event) => setUsername(event.target.value)}
            />
          </label>
          <label className="block space-y-1 text-sm font-semibold">
            Password
            <Input
              type="password"
              autoComplete="current-password"
              required
              disabled={!auth.isSuccess || pending}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
          {message && <Notice state="error">{message}</Notice>}
          <Button type="submit" fullWidth disabled={!auth.isSuccess || pending}>
            {pending ? 'Signing in…' : 'Sign in'}
            <ArrowRight size={17} aria-hidden />
          </Button>
        </form>
      </Card>
    </main>
  );
}
