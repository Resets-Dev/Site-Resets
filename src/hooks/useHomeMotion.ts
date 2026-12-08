import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import type { RefObject } from 'react';
import { registerPageScroll } from '../services/pageScroll';

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

let openingPlayed = false;

export function useHomeMotion(
  scope: RefObject<HTMLElement | null>,
  directVisit: boolean,
) {
  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;
      const media = gsap.matchMedia();

      media.add(
        '(prefers-reduced-motion: no-preference)',
        () => {
          const select = gsap.utils.selector(root);
          const heading = root.querySelector<HTMLElement>('#hero-title');
          const opening = root.querySelector<HTMLElement>('.motion-opening');
          const atTop = window.scrollY < 16 && !window.location.hash;
          let entrance: gsap.core.Timeline | undefined;
          let split: SplitText | undefined;

          if (atTop && heading) {
            split = SplitText.create(heading, {
              type: 'words',
              mask: 'words',
              aria: 'auto',
            });
            const playOpening = directVisit && !openingPlayed && opening;
            entrance = gsap.timeline({
              defaults: { ease: 'power3.out' },
              onComplete: () => split?.revert(),
            });

            if (playOpening) {
              openingPlayed = true;
              entrance
                .set(opening, { autoAlpha: 1 })
                .from(select('.motion-opening__mark'), {
                  scale: 0.92,
                  opacity: 0.5,
                  duration: 0.26,
                })
                .fromTo(
                  select('.motion-opening__arrow'),
                  { rotation: -105, opacity: 0.25 },
                  {
                    rotation: 230,
                    opacity: 1,
                    duration: 0.5,
                    ease: 'power2.inOut',
                  },
                  0,
                )
                .to(
                  opening,
                  {
                    clipPath: 'inset(0 0 100% 0 round 0 0 34vw 0)',
                    duration: 0.43,
                    ease: 'power3.inOut',
                  },
                  0.32,
                )
                .set(opening, { autoAlpha: 0 });
            }

            entrance
              .addLabel('hero', playOpening ? 0.34 : 0)
              .from(
                select('.home-hero__geometry'),
                {
                  clipPath: 'inset(17% 12% 22% 0 round 0 38% 38% 0)',
                  opacity: 0.35,
                  duration: 0.75,
                },
                'hero',
              )
              .from(
                select('.home-hero__geometry .reset-geometry__field'),
                {
                  scale: 0.9,
                  rotation: -9,
                  duration: 0.84,
                },
                'hero',
              )
              .from(
                select('.home-hero .home-kicker'),
                { y: 8, opacity: 0.4, duration: 0.4 },
                'hero+=0.09',
              )
              .from(
                split.words,
                { yPercent: 105, duration: 0.62, stagger: 0.042 },
                'hero+=0.13',
              )
              .from(
                select('.home-hero .ds-lead'),
                { y: 16, opacity: 0.35, duration: 0.52 },
                'hero+=0.34',
              )
              .from(
                select('.home-actions'),
                { y: 12, duration: 0.4 },
                'hero+=0.48',
              )
              .from(
                select('.home-actions > a'),
                { opacity: 0.5, duration: 0.4, stagger: 0.075 },
                'hero+=0.48',
              )
              .from(
                select('.home-hero__line'),
                { opacity: 0.45, y: 6, duration: 0.38 },
                'hero+=0.57',
              );
          }

          function finishEntrance() {
            if (entrance?.isActive()) entrance.progress(1);
          }
          window.addEventListener('keydown', finishEntrance);
          window.addEventListener('focusin', finishEntrance);

          const scrollCue = (trigger: Element, vars: gsap.TweenVars) => ({
            ...vars,
            ease: 'power2.out',
            immediateRender: false,
            scrollTrigger: { trigger, start: 'top 85%', once: true },
          });

          for (const title of select(
            '.home-intro h2, .home-about h2, .home-process h2, .home-benefits h2, .home-contact h2',
          )) {
            gsap.from(
              title,
              scrollCue(title, {
                y: 16,
                clipPath: 'inset(0 0 22% 0)',
                opacity: 0.55,
                duration: 0.65,
              }),
            );
          }

          const portfolioCards = select('.portfolio-item');
          if (portfolioCards.length) {
            gsap.from(portfolioCards, {
              y: 28,
              opacity: 0,
              duration: 0.7,
              stagger: 0.12,
              ease: 'power3.out',
              immediateRender: false,
              scrollTrigger: {
                trigger: '.portfolio-grid',
                start: 'top 84%',
                once: true,
              },
            });
          }

          const founderCards = select('.founder-card');
          if (founderCards.length) {
            gsap.from(founderCards, {
              y: 26,
              opacity: 0,
              duration: 0.68,
              stagger: 0.12,
              ease: 'power3.out',
              immediateRender: false,
              scrollTrigger: {
                trigger: '.founders-grid',
                start: 'top 84%',
                once: true,
              },
            });
          }

          const teamCards = select('.team-pillar-card');
          if (teamCards.length) {
            gsap.from(teamCards, {
              y: 22,
              opacity: 0,
              duration: 0.6,
              stagger: 0.08,
              ease: 'power3.out',
              immediateRender: false,
              scrollTrigger: {
                trigger: '.team-pillars',
                start: 'top 84%',
                once: true,
              },
            });
          }

          const serviceCards = select('.home-service-item');
          if (serviceCards.length) {
            gsap.from(serviceCards, {
              y: 28,
              opacity: 0,
              duration: 0.68,
              stagger: 0.09,
              ease: 'power3.out',
              immediateRender: false,
              scrollTrigger: {
                trigger: '.home-service-list',
                start: 'top 84%',
                once: true,
              },
            });
          }

          const aboutPillars = select('.home-about__pillar');
          if (aboutPillars.length) {
            gsap.from(aboutPillars, {
              y: 18,
              opacity: 0,
              duration: 0.55,
              stagger: 0.08,
              ease: 'power2.out',
              immediateRender: false,
              scrollTrigger: {
                trigger: '.home-about__pillars',
                start: 'top 86%',
                once: true,
              },
            });
          }

          const benefitCards = select('.home-benefits__grid article');
          if (benefitCards.length) {
            gsap.from(benefitCards, {
              y: 24,
              opacity: 0,
              duration: 0.64,
              stagger: 0.1,
              ease: 'power3.out',
              immediateRender: false,
              scrollTrigger: {
                trigger: '.home-benefits__grid',
                start: 'top 84%',
                once: true,
              },
            });
          }

          const contactStage = root.querySelector<HTMLElement>(
            '.home-contact__stage',
          );
          if (contactStage) {
            gsap.from(
              contactStage,
              scrollCue(contactStage, {
                y: 26,
                opacity: 0,
                duration: 0.72,
              }),
            );
          }

          const steps = root.querySelector<HTMLElement>('.home-process__steps');
          if (steps) {
            gsap.fromTo(
              steps,
              { '--process-progress': 0 },
              {
                '--process-progress': 1,
                ease: 'none',
                scrollTrigger: {
                  trigger: steps,
                  start: 'top 80%',
                  end: 'bottom 60%',
                  scrub: true,
                },
              },
            );
          }

          for (const item of select('.home-process__item')) {
            gsap.from(
              item.querySelector('.home-process__card'),
              scrollCue(item, {
                y: 20,
                opacity: 0,
                duration: 0.6,
              }),
            );
            ScrollTrigger.create({
              trigger: item,
              start: 'top 72%',
              onEnter: () => item.classList.add('is-reached'),
              onLeaveBack: () => item.classList.remove('is-reached'),
            });
          }

          return () => {
            window.removeEventListener('keydown', finishEntrance);
            window.removeEventListener('focusin', finishEntrance);
            split?.revert();
          };
        },
        root,
      );

      media.add(
        '(min-width: 721px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
        () => {
          const select = gsap.utils.selector(root);
          const lenis = new Lenis({
            autoRaf: false,
            duration: 0.9,
            smoothWheel: true,
            allowNestedScroll: false,
          });
          const unregister = registerPageScroll(lenis);
          const tick = (time: number) => lenis.raf(time * 1000);
          lenis.on('scroll', ScrollTrigger.update);
          gsap.ticker.add(tick);

          const field = select(
            '.home-hero__geometry .reset-geometry__register',
          );
          gsap.to(field, {
            y: 46,
            ease: 'none',
            scrollTrigger: {
              trigger: '#home',
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          });
          gsap.to(select('.home-about__art img'), {
            y: -24,
            ease: 'none',
            scrollTrigger: {
              trigger: '#sobre',
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          });

          const targets = [
            ...root.querySelectorAll<HTMLElement>(
              '.home-actions .btn-primary, .home-contact__actions .btn-primary',
            ),
          ];
          const clean = targets.map((target) => {
            const x = gsap.quickTo(target, 'x', {
              duration: 0.34,
              ease: 'power3.out',
            });
            const y = gsap.quickTo(target, 'y', {
              duration: 0.34,
              ease: 'power3.out',
            });
            function move(event: PointerEvent) {
              if (
                event.pointerType !== 'mouse' ||
                target.matches(':focus-visible')
              )
                return;
              const area = target.getBoundingClientRect();
              x(
                gsap.utils.clamp(
                  -9,
                  9,
                  (event.clientX - area.left - area.width / 2) * 0.13,
                ),
              );
              y(
                gsap.utils.clamp(
                  -7,
                  7,
                  (event.clientY - area.top - area.height / 2) * 0.13,
                ),
              );
            }
            function reset() {
              x(0);
              y(0);
            }
            target.addEventListener('pointermove', move);
            target.addEventListener('pointerleave', reset);
            target.addEventListener('focus', reset);
            return () => {
              target.removeEventListener('pointermove', move);
              target.removeEventListener('pointerleave', reset);
              target.removeEventListener('focus', reset);
            };
          });

          // Interactive 3D tilt + specular spotlight for service & portfolio glass cards
          const cards = [
            ...root.querySelectorAll<HTMLElement>(
              '.home-service-link, .portfolio-card, .founder-card',
            ),
          ];
          const cleanCards = cards.map((card) => {
            function onMove(event: PointerEvent) {
              if (event.pointerType !== 'mouse') return;
              const rect = card.getBoundingClientRect();
              const px = (event.clientX - rect.left) / rect.width;
              const py = (event.clientY - rect.top) / rect.height;
              const rx = (0.5 - py) * 7;
              const ry = (px - 0.5) * 8;
              card.style.setProperty('--card-x', `${(px * 100).toFixed(1)}%`);
              card.style.setProperty('--card-y', `${(py * 100).toFixed(1)}%`);
              card.style.setProperty('--card-rx', `${rx.toFixed(2)}deg`);
              card.style.setProperty('--card-ry', `${ry.toFixed(2)}deg`);
            }
            function onLeave() {
              card.style.setProperty('--card-rx', '0deg');
              card.style.setProperty('--card-ry', '0deg');
            }
            card.addEventListener('pointermove', onMove, { passive: true });
            card.addEventListener('pointerleave', onLeave);
            return () => {
              card.removeEventListener('pointermove', onMove);
              card.removeEventListener('pointerleave', onLeave);
            };
          });

          // Subtle ambient pointer spotlight on Hero
          const hero = root.querySelector<HTMLElement>('#home');
          function onHeroMove(event: PointerEvent) {
            if (!hero || event.pointerType !== 'mouse') return;
            const rect = hero.getBoundingClientRect();
            const mx = ((event.clientX - rect.left) / rect.width) * 100;
            const my = ((event.clientY - rect.top) / rect.height) * 100;
            hero.style.setProperty('--hero-mx', `${mx.toFixed(1)}%`);
            hero.style.setProperty('--hero-my', `${my.toFixed(1)}%`);
          }
          hero?.addEventListener('pointermove', onHeroMove, { passive: true });

          return () => {
            clean.forEach((dispose) => dispose());
            cleanCards.forEach((dispose) => dispose());
            hero?.removeEventListener('pointermove', onHeroMove);
            gsap.ticker.remove(tick);
            lenis.off('scroll', ScrollTrigger.update);
            unregister();
            lenis.destroy();
          };
        },
        root,
      );

      return () => media.revert();
    },
    { scope },
  );
}
