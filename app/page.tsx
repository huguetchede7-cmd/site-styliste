import Header from '@/components/Header';
import Hero from '@/components/Hero';
import Sections from '@/components/Sections';
import ContactForm from '@/components/ContactForm';
import { brand } from '@/lib/content';

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Sections />
        <section className="sec" id="contact">
  <div className="in two">
    <div>
      <h2>Parlons de votre projet</h2>
      <p>Décrivez la tenue que vous imaginez. Le styliste vous répond personnellement.</p>
      <a
        className="btn main"
        href={`https://wa.me/${brand.whatsapp}?text=${encodeURIComponent('Bonjour, je souhaite une création sur mesure.')}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        Écrire sur WhatsApp
      </a>
    </div>
    <ContactForm />
  </div>
</section>
      </main>
      <footer className="ftr"><div className="in"><span>© {new Date().getFullYear()} {brand.name}</span><span>Mentions légales · Confidentialité</span></div></footer>
    </>
  );
}