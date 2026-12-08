import { availableMedia } from 'virtual:resets-media';

export interface MediaAsset {
  src: string;
  avifSrc?: string;
  alt: string;
  placeholderLabel: string;
  placeholderHint: string;
}

export const mediaCatalog = {
  services: {
    sistemas: {
      src: '/assets/images/services/sistemas-web.jpg',
      avifSrc: '/assets/images/services/sistemas-web.avif',
      alt: 'Desenvolvimento de sistemas personalizados, sites e aplicações web pela Resets',
      placeholderLabel: 'Sistemas & Web',
      placeholderHint: '/assets/images/services/sistemas-web.jpg',
    },
    manutencao: {
      src: '/assets/images/services/hardware.jpg',
      avifSrc: '/assets/images/services/hardware.avif',
      alt: 'Montagem, diagnóstico e manutenção de computadores pela Resets',
      placeholderLabel: 'Hardware & Manutenção',
      placeholderHint: '/assets/images/services/hardware.jpg',
    },
    redes: {
      src: '/assets/images/services/redes-infraestrutura.jpg',
      avifSrc: '/assets/images/services/redes-infraestrutura.avif',
      alt: 'Redes empresariais, cabeamento estruturado e servidores configurados pela Resets',
      placeholderLabel: 'Redes & Infraestrutura',
      placeholderHint: '/assets/images/services/redes-infraestrutura.jpg',
    },
    seguranca: {
      src: '/assets/images/services/seguranca-eletronica.jpg',
      avifSrc: '/assets/images/services/seguranca-eletronica.avif',
      alt: 'Monitoramento, câmeras de segurança e controle de acesso pela Resets',
      placeholderLabel: 'Segurança Eletrônica',
      placeholderHint: '/assets/images/services/seguranca-eletronica.jpg',
    },
  },
  founders: {
    pedro: {
      src: '/assets/images/founders/pedro-lins.jpg',
      avifSrc: '/assets/images/founders/pedro-lins.avif',
      alt: 'Pedro Lins, Cofundador da Resets',
      placeholderLabel: 'Pedro Lins',
      placeholderHint: '/assets/images/founders/pedro-lins.jpg',
    },
    marcos: {
      src: '/assets/images/founders/marcos-gusttavo.jpg',
      avifSrc: '/assets/images/founders/marcos-gusttavo.avif',
      alt: 'Marcos Gusttavo, Cofundador da Resets',
      placeholderLabel: 'Marcos Gusttavo',
      placeholderHint: '/assets/images/founders/marcos-gusttavo.jpg',
    },
    together: {
      src: '/assets/images/founders/fundadores-resets.webp',
      avifSrc: '/assets/images/founders/fundadores-resets.avif',
      alt: 'Pedro Lins e Marcos Gusttavo, cofundadores da Resets',
      placeholderLabel: 'Fundadores da Resets',
      placeholderHint: '/assets/images/founders/fundadores-resets.webp',
    },
  },
  team: {
    workspace: {
      src: '/assets/images/team/equipe-resets.webp',
      avifSrc: '/assets/images/team/equipe-resets.avif',
      alt: 'Estrutura de trabalho e operação técnica da Resets',
      placeholderLabel: 'Estrutura Resets',
      placeholderHint: '/assets/images/team/equipe-resets.webp',
    },
  },
  projects: {
    gci: {
      src: '/assets/images/projects/gci-juridico.webp',
      avifSrc: '/assets/images/projects/gci-juridico.avif',
      alt: 'Interface do sistema GCI Jurídico desenvolvido pela Resets',
      placeholderLabel: 'GCI Jurídico',
      placeholderHint: '/assets/images/projects/gci-juridico.webp',
    },
    dwEngenharia: {
      src: '/assets/images/projects/dw-engenharia.webp',
      avifSrc: '/assets/images/projects/dw-engenharia.avif',
      alt: 'Presença digital institucional da DW Engenharia desenvolvida pela Resets',
      placeholderLabel: 'DW Engenharia',
      placeholderHint: '/assets/images/projects/dw-engenharia.webp',
    },
  },
} as const;

const bundledRealMedia = new Set<string>([
  '/assets/images/services/sistemas-web.jpg',
  '/assets/images/services/hardware.jpg',
  '/assets/images/services/redes-infraestrutura.jpg',
  '/assets/images/services/seguranca-eletronica.jpg',
  '/assets/images/founders/pedro-lins.jpg',
  '/assets/images/founders/marcos-gusttavo.jpg',
]);

export function hasRealMedia(path?: string): boolean {
  if (!path) return false;
  if (/^https?:\/\//i.test(path)) return true;
  return bundledRealMedia.has(path) || availableMedia.has(path);
}
