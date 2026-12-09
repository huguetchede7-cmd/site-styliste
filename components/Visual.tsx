import Image from 'next/image';

export default function Visual({ src, alt = '', hue = 0, ratio = '3/4' }: { src?: string; alt?: string; hue?: number; ratio?: string }) {
  return (
    <div className="vis" style={{ aspectRatio: ratio, ['--h' as string]: hue }}>
      {src && <Image src={src} alt={alt} fill sizes="(min-width: 800px) 33vw, 100vw" />}
    </div>
  );
}