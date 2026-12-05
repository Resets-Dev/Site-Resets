import { lazy, type ComponentType } from 'react';
import gciLogo from '../../assets/showcase/gci.png';
import type { ShowcaseProduct } from '../ShowcaseLauncher';

export type EcosystemSlot =
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right';

export interface EcosystemProduct extends ShowcaseProduct {
  id: string;
  subtitle: string;
  slot: EcosystemSlot;
  accent: string;
  App: ComponentType;
}

/**
 * Registro extensível dos produtos desenvolvidos pela Resets.
 * Novos produtos podem ser adicionados aqui ocupando os demais quadrantes
 * espaciais ('top-right', 'bottom-left', 'bottom-right') sem alterar a arquitetura.
 */
export const ecosystemProducts: EcosystemProduct[] = [
  {
    id: 'gci',
    name: 'GCI Jurídico',
    subtitle: 'Sistema jurídico interativo',
    logo: gciLogo,
    slot: 'top-left',
    accent: '#e5b84b',
    App: lazy(() => import('../gci/GciDemo')),
  },
];
