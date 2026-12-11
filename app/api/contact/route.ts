import { NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { Resend } from 'resend';
const resend = new Resend(process.env.RESEND_API_KEY);

const schema = z.object({
  nom: z.string().trim().min(2, 'Indiquez votre nom.').max(120),
  email: z.string().trim().email('Adresse e-mail invalide.').max(200),
  tel: z.string().trim().max(40).optional(),
  type: z.string().trim().max(60),
  message: z.string().trim().min(10, 'Décrivez votre demande en quelques mots.').max(4000),
  consent: z.literal('on', { error: 'Le consentement est obligatoire.' }),
  website: z.string().max(0).optional(),
});

export async function POST(req: Request) {
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'Requête invalide.' }, { status: 400 }); }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Données invalides.' }, { status: 400 });
  }
  const d = parsed.data;

  const { error } = await supabaseAdmin().from('requests').insert({
    name: d.nom, email: d.email, phone: d.tel || null, type: d.type, message: d.message, consent: true,
  });
  if (error) {
    console.error('Supabase :', error.message);
    return NextResponse.json({ error: 'Envoi impossible. Réessayez dans un instant.' }, { status: 500 });
  }

  try {
  const { error: mailError } = await resend.emails.send({
    from: 'HBC Atelier <onboarding@resend.dev>',
    to: 'huguetchede7@gmail.com',
    replyTo: d.email,
    subject: `Nouvelle demande : ${d.type}`,
    text: `Nom : ${d.nom}\nE-mail : ${d.email}\nTél : ${d.tel || '-'}\nType : ${d.type}\n\n${d.message}`,
  });
  if (mailError) console.error('E-mail :', mailError.message);
} catch (e) {
  console.error('E-mail :', e);
}

  return NextResponse.json({ ok: true });
}