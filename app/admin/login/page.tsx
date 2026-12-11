'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabaseBrowser } from '@/lib/supabase-browser';

export default function LoginPage() {
  const router = useRouter();
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setErr('');
    const f = new FormData(e.currentTarget);
    const { error } = await supabaseBrowser().auth.signInWithPassword({
      email: String(f.get('email')), password: String(f.get('password')),
    });
    if (error) { setErr('E-mail ou mot de passe incorrect.'); setBusy(false); return; }
    router.push('/admin');
    router.refresh();
  }

  return (
    <main className="page"><div className="in" style={{ maxWidth: 420 }}>
      <h1>Administration</h1>
      <form onSubmit={onSubmit}>
        <label>Adresse e-mail<input name="email" type="email" required autoComplete="email" /></label>
        <label>Mot de passe<input name="password" type="password" required autoComplete="current-password" /></label>
        <button className="btn main" type="submit" disabled={busy}>{busy ? 'Connexion…' : 'Se connecter'}</button>
        <p role="status" className="errmsg">{err}</p>
      </form>
    </div></main>
  );
}