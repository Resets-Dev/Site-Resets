import { useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { FloatingContact } from '../components/FloatingContact';
import { OpeningMark } from '../components/OpeningMark';
import { useHomeMotion } from '../hooks/useHomeMotion';
import { About } from './home/About';
import { Contact } from './home/Contact';
import { Differentials } from './home/Differentials';
import { Founders } from './home/Founders';
import { Hero } from './home/Hero';
import { Process } from './home/Process';
import { Projects } from './home/Projects';
import { Services } from './home/Services';
import { TeamStructure } from './home/TeamStructure';
import { Testimonials } from './home/Testimonials';
import '../styles/home.css';

export function HomePage() {
  const main = useRef<HTMLElement>(null);
  const { key } = useLocation();
  useHomeMotion(main, key === 'default');

  return (
    <>
      <main id="conteudo" ref={main} tabIndex={-1}>
        <OpeningMark />
        <Hero />
        <Services />
        <Projects />
        <Founders />
        <TeamStructure />
        <About />
        <Process />
        <Differentials />
        <Testimonials />
        <Contact />
      </main>
      <FloatingContact
        contextLabel="Falar com a Resets"
        source="floating_home"
      />
    </>
  );
}
