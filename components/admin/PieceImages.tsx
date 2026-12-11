'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { supabaseBrowser } from '@/lib/supabase-browser';
import { addImages, removeImage } from '@/app/admin/pieces-actions';

async function resize(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const s = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * s);
  c.height = Math.round(bmp.height * s);
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('resize'))), 'image/jpeg', 0.85));
}

export default function PieceImages({ pieceId, images }: { pieceId: string; images: string[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [, start] = useTransition();

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []).filter((f) => f.type.startsWith('image/'));
    e.target.value = '';
    if (!files.length) return;
    setBusy(true); setMsg('');
    try {
      const sb = supabaseBrowser();
      const urls: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const blob = await resize(files[i]);
        const path = `pieces/${pieceId}/${Date.now()}-${i}.jpg`;
        const { error } = await sb.storage.from('images').upload(path, blob, { contentType: 'image/jpeg' });
        if (error) throw new Error(error.message);
        urls.push(sb.storage.from('images').getPublicUrl(path).data.publicUrl);
      }
      const r = await addImages(pieceId, urls);
      setMsg(r.ok ? `${urls.length} photo(s) ajoutée(s).` : 'Enregistrement impossible.');
      router.refresh();
    } catch (err) {
      setMsg(`Envoi impossible : ${err instanceof Error ? err.message : 'erreur'}`);
    }
    setBusy(false);
  }

  return (
    <div>
      <h2>Photos</h2>
      <label>Ajouter des photos<input type="file" accept="image/*" multiple onChange={onPick} disabled={busy} /></label>
      <p role="status" className={msg.startsWith('Envoi impossible') ? 'errmsg' : 'okmsg'}>{busy ? 'Envoi en cours…' : msg}</p>
      {images.length === 0 && <p>Aucune photo pour le moment.</p>}
      <div className="thumbs">
        {images.map((u) => (
          <div className="thumb" key={u}>
            <img src={u} alt="" />
            <button className="btn sm danger" type="button" onClick={() => start(async () => { await removeImage(pieceId, u); router.refresh(); })}>
              Retirer
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}