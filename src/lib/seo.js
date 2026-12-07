import * as fallbackData from '@/data/portfolio';
import { sanitizeHref, sanitizeEmail } from '@/lib/sanitize';

const rawSiteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://ratul-notfound.github.io')
  .trim()
  .replace(/\/+$/, '');

export const SITE_URL = rawSiteUrl || 'https://ratul-notfound.github.io';
export const DEFAULT_OG_IMAGE = '/og-image.png';

export const CORE_KEYWORDS = [
  'Mahmud Hasan Ratul',
  'Mahmud Ratul',
  'Ratul NotFound',
  'Ratul-NotFound',
  'Mahmud Hasan Ratul Portfolio',
  'Mahmud Hasan Ratul DIU',
  'DIUCPC Vice President',
  'Full-Stack Developer Bangladesh',
  'AI Automation Engineer Bangladesh',
  'Next.js 14 Developer',
  'RAG Document Intelligence',
  'Edge AI TinyML Engineer',
  'Daffodil International University CSE',
];

export function normalizeCanonicalPath(path = '/') {
  if (!path || path === '/') return '/';
  const cleaned = path.startsWith('/') ? path : `/${path}`;
  return cleaned.endsWith('/') ? cleaned : `${cleaned}/`;
}

export function buildPageMetadata({
  title,
  description,
  path = '/',
  keywords = [],
  type = 'website',
}) {
  const canonicalPath = normalizeCanonicalPath(path);
  const fullUrl = canonicalPath === '/' ? `${SITE_URL}/` : `${SITE_URL}${canonicalPath}`;

  return {
    title,
    description,
    keywords: Array.from(new Set([...keywords, ...CORE_KEYWORDS])),
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title,
      description,
      url: fullUrl,
      siteName: 'Mahmud Hasan Ratul Portfolio',
      locale: 'en_US',
      type,
      images: [
        {
          url: DEFAULT_OG_IMAGE,
          width: 1200,
          height: 630,
          alt: 'Mahmud Hasan Ratul — Full-Stack Developer & AI Automation Engineer',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [DEFAULT_OG_IMAGE],
    },
  };
}

export function serializeJsonLd(data) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function buildPortfolioJsonLd({
  data = {},
  path = '/',
  pageTitle,
  pageDescription,
  includeProjects = false,
  includeResearch = false,
}) {
  const person = { ...fallbackData.personInfo, ...(data.personInfo || {}) };
  const skills = Array.isArray(data.techSkills) && data.techSkills.length > 0
    ? data.techSkills
    : fallbackData.techSkills;
  const projects = Array.isArray(data.projects) && data.projects.length > 0
    ? data.projects
    : fallbackData.projects;
  const papers = Array.isArray(data.researchPapers) && data.researchPapers.length > 0
    ? data.researchPapers
    : fallbackData.researchPapers;
  const edu = Array.isArray(data.education) && data.education.length > 0
    ? data.education[0]
    : fallbackData.education[0];

  const canonicalPath = normalizeCanonicalPath(path);
  const pageUrl = canonicalPath === '/' ? `${SITE_URL}/` : `${SITE_URL}${canonicalPath}`;
  const personId = `${SITE_URL}/#person`;
  const websiteId = `${SITE_URL}/#website`;

  const githubUrl = sanitizeHref(person.github, 'https://github.com/Ratul-NotFound');
  const linkedinUrl = sanitizeHref(person.linkedin, 'https://www.linkedin.com/in/mahmud-hasan-ratul');
  const twitterUrl = sanitizeHref(person.twitter, 'https://twitter.com/ratul_dev');
  const email = sanitizeEmail(person.email, 'mhratul.dev@gmail.com');

  const sameAs = Array.from(new Set([githubUrl, linkedinUrl, twitterUrl].filter((u) => u && u.startsWith('http'))));
  const knowsAbout = Array.from(
    new Set([
      ...(Array.isArray(person.skills) ? person.skills : []),
      ...skills.map((s) => s?.name).filter(Boolean),
      'Full-Stack Web Development',
      'AI Automation Workflows',
      'Retrieval-Augmented Generation (RAG)',
      'Edge AI & TinyML',
    ])
  );

  const graph = [
    {
      '@type': 'Person',
      '@id': personId,
      name: person.name || 'Mahmud Hasan Ratul',
      alternateName: ['Mahmud Ratul', 'Ratul-NotFound', 'Ratul'],
      jobTitle: person.title || person.role || 'Full-Stack Developer & AI Automation Engineer',
      description: person.about || person.bio || pageDescription,
      url: `${SITE_URL}/`,
      image: `${SITE_URL}/og-image.png`,
      email: `mailto:${email}`,
      sameAs,
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Savar, Dhaka',
        addressCountry: 'BD',
      },
      alumniOf: {
        '@type': 'CollegeOrUniversity',
        name: edu?.institution || 'Daffodil International University (DIU)',
      },
      knowsAbout,
    },
    {
      '@type': 'WebSite',
      '@id': websiteId,
      url: `${SITE_URL}/`,
      name: 'Mahmud Hasan Ratul Portfolio',
      description: pageDescription,
      publisher: { '@id': personId },
      inLanguage: 'en-US',
    },
    {
      '@type': canonicalPath === '/' ? 'ProfilePage' : 'WebPage',
      '@id': `${pageUrl}#webpage`,
      url: pageUrl,
      name: pageTitle,
      description: pageDescription,
      isPartOf: { '@id': websiteId },
      mainEntity: { '@id': personId },
      about: { '@id': personId },
      primaryImageOfPage: {
        '@type': 'ImageObject',
        url: `${SITE_URL}${DEFAULT_OG_IMAGE}`,
        width: 1200,
        height: 630,
      },
      inLanguage: 'en-US',
    },
  ];

  if (canonicalPath !== '/') {
    const cleanLabel = pageTitle.split('|')[0].trim();
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: `${SITE_URL}/`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: cleanLabel,
          item: pageUrl,
        },
      ],
    });
  }

  if (includeProjects && projects.length > 0) {
    graph.push({
      '@type': 'ItemList',
      name: 'Featured Software & AI Projects',
      itemListElement: projects.map((proj, index) => {
        const techList = Array.isArray(proj.tech)
          ? proj.tech
          : typeof proj.tech === 'string'
          ? proj.tech.split(',').map((s) => s.trim()).filter(Boolean)
          : [];
        const liveHref = sanitizeHref(proj.liveUrl, '');
        const codeHref = sanitizeHref(proj.githubUrl, '');
        return {
          '@type': 'ListItem',
          position: index + 1,
          item: {
            '@type': 'SoftwareApplication',
            name: proj.title,
            description: proj.longDesc || proj.description || proj.title,
            applicationCategory: proj.category || 'DeveloperApplication',
            operatingSystem: 'Web',
            author: { '@id': personId },
            ...(liveHref ? { url: liveHref } : codeHref ? { url: codeHref } : {}),
            ...(codeHref ? { codeRepository: codeHref } : {}),
            ...(techList.length > 0 ? { keywords: techList.join(', ') } : {}),
          },
        };
      }),
    });
  }

  if (includeResearch && papers.length > 0) {
    graph.push({
      '@type': 'ItemList',
      name: 'AI & Edge Computing Research Publications',
      itemListElement: papers.map((paper, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        item: {
          '@type': 'ScholarlyArticle',
          headline: paper.title,
          name: paper.title,
          abstract: paper.abstract || paper.title,
          author: { '@id': personId },
          ...(paper.year ? { datePublished: String(paper.year) } : {}),
          ...(paper.doi ? { identifier: `https://doi.org/${encodeURIComponent(paper.doi)}` } : {}),
          ...(paper.domain ? { about: paper.domain } : {}),
        },
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}
