import { companySocialLinks, founders, siteUrl } from './site.ts';

export const organizationId = `${siteUrl}/#organization`;
export const organizationSameAs = Object.values(companySocialLinks);

export const founderEntities = founders.map((founder) => ({
  '@type': 'Person',
  '@id': `${siteUrl}/#${founder.id}`,
  name: founder.name,
  jobTitle: founder.role,
  sameAs: [founder.github, founder.instagram],
}));

export const organizationStructuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': organizationId,
      name: 'Resets Dev',
      alternateName: 'resets',
      url: siteUrl,
      logo: `${siteUrl}/brand/apple-touch-icon.png`,
      description:
        'Desenvolvimento de software, criação de sites profissionais, sistemas sob medida e soluções em tecnologia.',
      sameAs: organizationSameAs,
      founder: founderEntities.map(({ '@id': id }) => ({ '@id': id })),
    },
    ...founderEntities,
  ],
};
