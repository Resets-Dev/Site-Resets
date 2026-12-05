import { useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useHomeMotion } from '../hooks/useHomeMotion';
import { OpeningMark } from '../components/OpeningMark';
import { FloatingContact } from '../components/FloatingContact';
import { Hero } from './home/Hero';
import { Services } from './home/Services';
import { Projects } from './home/Projects';
import { About } from './home/About';
import { Process } from './home/Process';
import { Differentials } from './home/Differentials';
import { Contact } from './home/Contact';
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
        <About />
        <Process />
        <Differentials />
        <Contact />
      </main>
      <FloatingContact />
    </>
  );
}
