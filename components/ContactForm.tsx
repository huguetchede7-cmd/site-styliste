'use client';
import { useState } from 'react';

type State = 'idle' | 'sending' | 'ok' | 'error';

export default function ContactForm() {
  const [state, setState] = useState<State>('idle');
  const [msg, setMsg] = useState('');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setState('sending'); setMsg('');
    const data = Object.fromEntries(new FormData(form));
    try {
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      const json = await res.json();
      if (!res.ok) { setState('error'); setMsg(json.error ?? 'Envoi impossible. Réessayez dans un instant.'); return; }
      setState('ok'); setMsg('Merci, votre demande est bien reçue.');
      form.reset();
    } catch { setState('error'); setMsg('Connexion impossible. Réessayez dans un instant.'); }
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <label>Nom et prénom<input name="nom" required autoComplete="name" /></label>
      <label>Adresse e-mail<input name="email" type="email" required autoComplete="email" /></label>
      <label>Téléphone (facultatif)<input name="tel" type="tel" autoComplete="tel" /></label>
      <label>Type de demande
        <select name="type"><option>Création sur mesure</option><option>Tenue de cérémonie</option><option>Collaboration</option><option>Rendez-vous</option><option>Autre</option></select>
      </label>
      <label>Message<textarea name="message" required /></label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="trap" />
      <label className="chk"><input type="checkbox" name="consent" required /><span>J’accepte que mes données soient utilisées pour répondre à ma demande.</span></label>
      <button className="btn main" type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'Envoi…' : 'Envoyer la demande'}</button>
      <p role="status" className={state === 'ok' ? 'okmsg' : 'errmsg'}>{msg}</p>
    </form>
  );
}