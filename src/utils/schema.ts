import { SITE_URL, person, website } from '../data/site';

export type JsonLdNode = Record<string, unknown>;

export type PageType = 'WebPage' | 'ProfilePage' | 'CollectionPage' | 'AboutPage';

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export interface PageGraphOptions {
  pathname: string;
  title: string;
  description: string;
  pageType?: PageType;
  extra?: JsonLdNode[];
}

const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const PERSON_IMAGE_ID = `${SITE_URL}/#person-image`;

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  const normalized = path.startsWith('/') ? path : `/${path}`;

  if (normalized === '/') {
    return `${SITE_URL}/`;
  }

  const hasExtension = /\.[a-z0-9]+$/i.test(normalized);
  const withSlash =
    hasExtension || normalized.endsWith('/') ? normalized : `${normalized.replace(/\/+$/, '')}/`;

  return `${SITE_URL}${withSlash}`;
}

export function imageUrl(featuredImage?: string): string | undefined {
  if (!featuredImage) {
    return undefined;
  }

  if (/^https?:\/\//i.test(featuredImage)) {
    return featuredImage;
  }

  const path = featuredImage.startsWith('/static/images/')
    ? featuredImage
    : `/static/images/${featuredImage.replace(/^\/+/, '')}`;

  return absoluteUrl(path);
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

function personNode(): JsonLdNode {
  return {
    '@type': 'Person',
    '@id': PERSON_ID,
    name: person.name,
    alternateName: [...person.alternateName],
    givenName: person.givenName,
    familyName: person.familyName,
    url: absoluteUrl('/'),
    image: { '@id': PERSON_IMAGE_ID },
    email: person.email,
    jobTitle: person.jobTitle,
    description: person.description,
    homeLocation: {
      '@type': 'State',
      name: person.locationName,
      containedInPlace: {
        '@type': 'Country',
        name: 'United States',
      },
    },
    hasOccupation: person.occupations.map((name) => ({
      '@type': 'Occupation',
      name,
    })),
    knowsAbout: [...person.knowsAbout],
    sameAs: [...person.sameAs],
  };
}

function personImageNode(): JsonLdNode {
  return {
    '@type': 'ImageObject',
    '@id': PERSON_IMAGE_ID,
    url: absoluteUrl(person.imagePath),
    contentUrl: absoluteUrl(person.imagePath),
    caption: person.name,
  };
}

function websiteNode(): JsonLdNode {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: absoluteUrl('/'),
    name: website.name,
    alternateName: website.alternateName,
    description: website.description,
    inLanguage: 'en-US',
    publisher: { '@id': PERSON_ID },
    author: { '@id': PERSON_ID },
    copyrightHolder: { '@id': PERSON_ID },
  };
}

export function breadcrumbsFor(pathname: string, pageTitle: string): BreadcrumbItem[] {
  const path = pathname === '/' ? '/' : pathname.replace(/\/+$/, '') || '/';
  const crumbs: BreadcrumbItem[] = [{ name: 'Home', path: '/' }];

  if (path === '/') {
    return crumbs;
  }

  const parts = path.split('/').filter(Boolean);

  if (parts[0] === 'blog') {
    crumbs.push({ name: 'Blog', path: '/blog/' });

    if (parts[1] === 'tag' && parts[2]) {
      crumbs.push({ name: parts[2], path });
    } else if (parts.length > 1) {
      crumbs.push({ name: pageTitle, path });
    }

    return crumbs;
  }

  if (parts[0] === 'projects' || parts[0] === 'project') {
    crumbs.push({ name: 'Projects', path: '/projects/' });

    if (parts[0] === 'project' && parts[1]) {
      crumbs.push({ name: pageTitle, path });
    }

    return crumbs;
  }

  if (parts[0] === 'about') {
    crumbs.push({ name: 'About', path: '/about/' });
    return crumbs;
  }

  crumbs.push({ name: pageTitle, path });
  return crumbs;
}

function breadcrumbNode(pageUrl: string, crumbs: BreadcrumbItem[]): JsonLdNode {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${pageUrl}#breadcrumb`,
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  };
}

function webpageNode(options: {
  pageUrl: string;
  title: string;
  description: string;
  pageType: PageType;
  includeBreadcrumb: boolean;
}): JsonLdNode {
  const node: JsonLdNode = {
    '@type': options.pageType,
    '@id': `${options.pageUrl}#webpage`,
    url: options.pageUrl,
    name: options.title,
    description: options.description,
    inLanguage: 'en-US',
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': PERSON_ID },
    publisher: { '@id': PERSON_ID },
  };

  if (options.includeBreadcrumb) {
    node.breadcrumb = { '@id': `${options.pageUrl}#breadcrumb` };
  }

  if (options.pageType === 'ProfilePage') {
    node.mainEntity = { '@id': PERSON_ID };
  }

  return node;
}

export function blogPostingNode(options: {
  pathname: string;
  title: string;
  description: string;
  datePublished: string;
  dateModified?: string;
  featuredImage?: string;
  tags?: string[];
}): JsonLdNode {
  const pageUrl = absoluteUrl(options.pathname);
  const image = imageUrl(options.featuredImage);
  const node: JsonLdNode = {
    '@type': 'BlogPosting',
    '@id': `${pageUrl}#article`,
    headline: options.title,
    name: options.title,
    description: options.description,
    datePublished: options.datePublished,
    dateModified: options.dateModified || options.datePublished,
    inLanguage: 'en-US',
    author: { '@id': PERSON_ID },
    publisher: { '@id': PERSON_ID },
    mainEntityOfPage: { '@id': `${pageUrl}#webpage` },
    isPartOf: { '@id': WEBSITE_ID },
    url: pageUrl,
  };

  if (image) {
    node.image = image;
  }

  if (options.tags?.length) {
    node.keywords = options.tags.join(', ');
    node.articleSection = options.tags[0];
  }

  return node;
}

export function creativeWorkNode(options: {
  pathname: string;
  title: string;
  description: string;
  datePublished: string;
  dateModified?: string;
  featuredImage?: string;
  tags?: string[];
  gitHubUrl?: string;
  liveUrl?: string;
}): JsonLdNode {
  const pageUrl = absoluteUrl(options.pathname);
  const image = imageUrl(options.featuredImage);
  const sameAs = [options.liveUrl, options.gitHubUrl].filter((url): url is string => Boolean(url));
  const node: JsonLdNode = {
    '@type': 'CreativeWork',
    '@id': `${pageUrl}#work`,
    name: options.title,
    description: options.description,
    dateCreated: options.datePublished,
    dateModified: options.dateModified || options.datePublished,
    inLanguage: 'en-US',
    author: { '@id': PERSON_ID },
    creator: { '@id': PERSON_ID },
    publisher: { '@id': PERSON_ID },
    mainEntityOfPage: { '@id': `${pageUrl}#webpage` },
    url: options.liveUrl || pageUrl,
  };

  if (image) {
    node.image = image;
  }

  if (options.tags?.length) {
    node.keywords = options.tags.join(', ');
  }

  if (options.gitHubUrl) {
    node.codeRepository = options.gitHubUrl;
  }

  if (sameAs.length) {
    node.sameAs = sameAs;
  }

  return node;
}

export function blogNode(): JsonLdNode {
  return {
    '@type': 'Blog',
    '@id': `${absoluteUrl('/blog/')}#blog`,
    name: 'Mission Mike Blog',
    url: absoluteUrl('/blog/'),
    description: 'Read about software development, career growth, and more from Mission Mike.',
    inLanguage: 'en-US',
    publisher: { '@id': PERSON_ID },
    author: { '@id': PERSON_ID },
  };
}

export function buildPageGraph(options: PageGraphOptions): {
  '@context': string;
  '@graph': JsonLdNode[];
} {
  const pageUrl = absoluteUrl(options.pathname);
  const pageType = options.pageType ?? 'WebPage';
  const crumbs = breadcrumbsFor(options.pathname, options.title);
  const includeBreadcrumb = crumbs.length > 1;
  const graph: JsonLdNode[] = [
    personImageNode(),
    personNode(),
    websiteNode(),
    webpageNode({
      pageUrl,
      title: options.title,
      description: options.description,
      pageType,
      includeBreadcrumb,
    }),
  ];

  if (includeBreadcrumb) {
    graph.push(breadcrumbNode(pageUrl, crumbs));
  }

  if (options.extra?.length) {
    graph.push(...options.extra);
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}
