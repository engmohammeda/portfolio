import { useEffect, useState } from 'react';
import { CapabilitiesSheet } from './components/CapabilitiesSheet';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { Instruments } from './components/Instruments';
import { Journey } from './components/Journey';
import { Navbar } from './components/Navbar';
import { Offer } from './components/Offer';
import { Profile } from './components/Profile';
import { Projects, type ProjectFilter } from './components/Projects';
import { SiteShowcase } from './components/SiteShowcase';
import { IconWhatsApp } from './components/ui';
import { profile, type TrackId } from './data';

export default function App() {
  const [filter, setFilter] = useState<ProjectFilter>({ kind: 'all', track: 'all' });
  const [subject, setSubject] = useState('');
  const [showWa, setShowWa] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowWa(window.scrollY > 420);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const showSamples = (id: TrackId) => {
    setFilter({ kind: 'all', track: id });
    document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
  };

  const request = (s: string) => {
    setSubject(s);
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-black text-fg">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:start-4 focus:z-[80] focus:rounded-full focus:bg-safety focus:px-5 focus:py-2.5 focus:text-sm focus:font-bold focus:text-ink"
      >
        تخطي إلى المحتوى
      </a>

      <Navbar />

      <main id="main">
        <Hero />
        <SiteShowcase />
        <Profile />
        <Instruments />
        <CapabilitiesSheet onShowSamples={showSamples} onRequest={request} />
        <Projects filter={filter} onFilter={setFilter} />
        <Journey />
        <Offer onRequest={() => request('فرصة وظيفية')} />
        <Contact subject={subject} />
      </main>

      <Footer />

      {/* زر واتساب عائم يظهر بهدوء بعد تجاوز شاشة الافتتاح */}
      <a
        href={profile.whatsapp}
        target="_blank"
        rel="noreferrer"
        aria-label="تواصل عبر واتساب"
        tabIndex={showWa ? 0 : -1}
        aria-hidden={!showWa}
        className={`liquid-glass liquid-glass--dark fixed bottom-5 end-5 z-50 grid h-12 w-12 place-items-center rounded-full text-safety transition-all duration-300 hover:scale-105 ${
          showWa ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'
        }`}
      >
        <IconWhatsApp className="h-5 w-5" />
      </a>
    </div>
  );
}
