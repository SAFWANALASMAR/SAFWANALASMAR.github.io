import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const textOrList = z.union([z.string(), z.array(z.string())]);

const serviceText = z.object({
  title: z.string(),
  audience: z.string(),
  summary: z.string(),
  includes: z.array(z.string()),
});

const services = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/services' }),
  schema: z.object({
    order: z.number(),
    icon: z.enum(['web', 'document', 'archive', 'nonprofit', 'analysis']),
    ar: serviceText,
    en: serviceText,
  }),
});

const projectText = z.object({
  title: z.string(),
  summary: z.string(),
  org: z.string().optional(),
  challenge: textOrList.optional(),
  solution: textOrList.optional(),
  role: textOrList.optional(),
  tools: z.array(z.string()).optional(),
  result: textOrList.optional(),
  availability: z.string().optional(),
});

export const projectTypes = [
  'web-system',
  'automation',
  'web-app',
  'digital-transformation',
  'business-analysis',
] as const;

const projects = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/projects' }),
  schema: z.object({
    order: z.number(),
    featured: z.boolean().default(false),
    year: z.number(),
    type: z.enum(projectTypes),
    status: z.enum(['in-progress']).optional(),
    tags: z.array(z.string()),
    link: z.url().optional(),
    image: z.string().optional(),
    // Pixel size of `image`, so the page reserves its space before it loads.
    imageSize: z.tuple([z.number(), z.number()]).optional(),
    ar: projectText,
    en: projectText,
  }),
});

const landingText = z.object({
  metaTitle: z.string(),
  metaDescription: z.string(),
  eyebrow: z.string(),
  title: z.string(),
  intro: z.string(),
  benefits: z.array(z.object({ title: z.string(), text: z.string() })).min(3),
  includes: z.array(z.string()).min(3),
  faq: z.array(z.object({ q: z.string(), a: z.string() })).min(2),
});

// Ad landing pages: one per advertised service, at /lp/<id>/ (Arabic) and /en/lp/<id>/.
const landing = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/landing' }),
  schema: z.object({
    order: z.number(),
    icon: z.enum(['nonprofit', 'web', 'trend']),
    // Contact form service to preselect, and the related projects shown as proof.
    preset: z.string(),
    projects: z.array(z.string()).min(1),
    ar: landingText,
    en: landingText,
  }),
});

const packageText = z.object({
  title: z.string(),
  summary: z.string(),
  includes: z.array(z.string()).min(3),
  excludes: z.string(),
  delivery: z.string(),
  // What the client should write in the order form.
  needs: z.string(),
});

// Fixed-price packages at /packages/; each opens the request form with itself preselected (?package=<id>).
const packages = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/packages' }),
  schema: z.object({
    order: z.number(),
    group: z.enum(['sites', 'stores', 'work']),
    price: z.number().int().positive(),
    monthly: z.boolean(),
    // "<category>:<type>" from REQUEST_CATEGORIES (packages/shared).
    requestType: z.string().regex(/^[a-z]+:[a-z0-9-]+$/),
    // Optional payment link shown after ordering; empty = the link is sent after the scope is confirmed.
    payUrl: z.union([z.literal(''), z.url({ protocol: /^https$/ })]),
    // Optional extras the client can add in the order form, each with its own price (up to `max` of each).
    addons: z.array(
      z.object({
        id: z.string().regex(/^[a-z]+$/),
        price: z.number().int().positive(),
        monthly: z.boolean().default(false),
        max: z.number().int().positive().default(1),
        ar: z.string(),
        en: z.string(),
      }),
    ),
    ar: packageText,
    en: packageText,
  }),
});

const pageMeta = z.object({ title: z.string(), description: z.string() });

const site = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/site' }),
  schema: z.object({
    meta: z.object({
      siteName: z.string(),
      pages: z.object({
        home: pageMeta,
        services: pageMeta,
        packages: pageMeta,
        projects: pageMeta,
        about: pageMeta,
        contact: pageMeta,
        request: pageMeta,
        privacy: pageMeta,
        notFound: pageMeta,
      }),
    }),
    nav: z.object({
      home: z.string(),
      services: z.string(),
      packages: z.string(),
      projects: z.string(),
      about: z.string(),
      contact: z.string(),
      request: z.string(),
      requestShort: z.string(),
      switchLang: z.string(),
      switchLangLabel: z.string(),
      themeToggle: z.string(),
      menu: z.string(),
      skip: z.string(),
      primary: z.string(),
    }),
    hero: z.object({
      name: z.string(),
      title: z.string(),
      value: z.string(),
      support: z.string(),
      ctaPrimary: z.string(),
      ctaSecondary: z.string(),
      scene: z.object({ label: z.string(), steps: z.array(z.string()).length(3) }),
      rotatingLead: z.string(),
      rotating: z.array(z.string()),
      chips: z
        .array(z.object({ icon: z.enum(['star', 'users', 'archive', 'document']), value: z.string(), label: z.string() }))
        .max(2),
      stackLabel: z.string(),
    }),
    stats: z.object({
      label: z.string(),
      items: z.array(
        z.object({
          value: z.string(),
          label: z.string(),
          icon: z.enum(['archive', 'document', 'users', 'star', 'web', 'shield', 'files', 'folder', 'award']).optional(),
        }),
      ),
    }),
    home: z.object({
      servicesTitle: z.string(),
      servicesIntro: z.string(),
      servicesMore: z.string(),
      projectsTitle: z.string(),
      projectsIntro: z.string(),
      projectsMore: z.string(),
      processTitle: z.string(),
      process: z.array(z.object({ title: z.string(), text: z.string() })),
      cta: z.string(),
      ctaButton: z.string(),
      available: z.string(),
      launch: z.object({ badge: z.string(), text: z.string(), cta: z.string() }),
      spotlight: z.object({
        eyebrow: z.string(),
        title: z.string(),
        imageAlt: z.string(),
        points: z.array(z.object({ icon: z.enum(['users', 'shield', 'layout', 'user-check']), text: z.string() })),
      }),
      rating: z.object({ title: z.string(), starsLabel: z.string(), more: z.string() }),
    }),
    services: z.object({
      title: z.string(),
      intro: z.string(),
      audienceLabel: z.string(),
      includesLabel: z.string(),
      request: z.string(),
      pricing: z.string(),
      packagesCta: z.string(),
    }),
    packages: z.object({
      title: z.string(),
      intro: z.string(),
      groups: z.object({ sites: z.string(), stores: z.string(), work: z.string() }),
      excludesLabel: z.string(),
      monthly: z.string(),
      order: z.string(),
      ask: z.string(),
      stepsTitle: z.string(),
      steps: z.array(z.object({ title: z.string(), text: z.string() })).length(4),
      customTitle: z.string(),
      customText: z.string(),
      customCta: z.string(),
      policiesTitle: z.string(),
      policies: z.array(z.object({ title: z.string(), points: z.array(z.string()) })),
      docLabel: z.string(),
      chosenLabel: z.string(),
      change: z.string(),
      detailsLabel: z.string(),
      sentText: z.string(),
      requestIntro: z.string(),
      stepLabel: z.string(),
      world: z.object({ label: z.string(), hint: z.string(), details: z.string(), pause: z.string(), play: z.string() }),
      pay: z.string(),
      addons: z.object({ card: z.string(), cardPhone: z.string(), title: z.string(), hint: z.string(), line: z.string(), total: z.string(), more: z.string(), less: z.string() }),
    }),
    projects: z.object({
      title: z.string(),
      intro: z.string(),
      filterLabel: z.string(),
      all: z.string(),
      viewCase: z.string(),
      inProgress: z.string(),
      live: z.string(),
      visit: z.string(),
      back: z.string(),
      caseMedia: z.object({ title: z.string(), text: z.string(), pdf: z.string(), video: z.string() }),
      portfolio: z.object({ title: z.string(), text: z.string(), download: z.string(), video: z.string() }),
      types: z.record(z.enum(projectTypes), z.string()),
      labels: z.object({
        year: z.string(),
        type: z.string(),
        org: z.string(),
        tags: z.string(),
        challenge: z.string(),
        solution: z.string(),
        role: z.string(),
        tools: z.string(),
        result: z.string(),
        availability: z.string(),
        link: z.string(),
      }),
    }),
    about: z.object({
      title: z.string(),
      photoAlt: z.string(),
      initials: z.string(),
      bio: z.string(),
      timelineTitle: z.string(),
      timeline: z.array(
        z.object({
          period: z.string(),
          org: z.string(),
          role: z.string(),
          icon: z.enum(['briefcase', 'web', 'teach', 'analysis', 'nonprofit', 'cart', 'send', 'book', 'utensils', 'cake', 'car', 'code']).optional(),
          points: z.array(z.string()).optional(),
          // Unpaid role: stays on the site timeline, and the CV lists it under volunteering.
          volunteer: z.boolean().optional(),
          link: z.url().optional(),
          linkLabel: z.string().optional(),
        }),
      ),
      educationTitle: z.string(),
      education: z.array(
        z.object({
          title: z.string(),
          org: z.string().optional(),
          date: z.string(),
          icon: z.enum(['cap', 'briefcase', 'sparkles', 'cart', 'chart', 'star', 'book', 'award', 'code']).optional(),
          image: z.string().optional(),
          highlight: z.boolean().optional(),
        }),
      ),
      marketing: z.object({
        title: z.string(),
        intro: z.string(),
        projects: z.array(
          z.object({
            icon: z.enum(['cart', 'chart', 'sparkles', 'send', 'heart']),
            name: z.string(),
            period: z.string(),
            role: z.string(),
            points: z.array(z.string()),
            link: z.url().optional(),
          }),
        ),
        certsTitle: z.string(),
        certs: z.array(z.object({ title: z.string(), org: z.string(), date: z.string(), note: z.string().optional() })),
      }),
      highlightLabel: z.string(),
      showMore: z.string(),
      certificateView: z.string(),
      certificateClose: z.string(),
      reviews: z.object({
        title: z.string(),
        intro: z.string(),
        stats: z.array(z.object({ value: z.string(), label: z.string() })),
        items: z.array(z.object({ name: z.string(), date: z.string(), text: z.string() })),
        more: z.string(),
        link: z.url(),
        note: z.string(),
      }),
      skillsTitle: z.string(),
      skills: z.array(z.object({ category: z.string(), items: z.array(z.string()) })),
      volunteerTitle: z.string(),
      volunteer: z.array(z.object({ icon: z.enum(['mosque', 'droplet', 'heart']), title: z.string(), period: z.string() })),
      languagesTitle: z.string(),
      languages: z.array(z.object({ name: z.string(), level: z.string() })),
    }),
    contact: z.object({
      title: z.string(),
      intro: z.string(),
      formTitle: z.string(),
      name: z.string(),
      email: z.string(),
      service: z.string(),
      servicePlaceholder: z.string(),
      serviceOther: z.string(),
      message: z.string(),
      submit: z.string(),
      formMailto: z.string(),
      formNotReady: z.string(),
      extraServices: z.array(z.object({ id: z.string().regex(/^[a-z0-9-]+$/), label: z.string() })),
      status: z.object({
        sending: z.string(),
        sent: z.string(),
        invalid: z.string(),
        captcha: z.string(),
        rate_limited: z.string(),
        forbidden: z.string(),
        unavailable: z.string(),
      }),
      directTitle: z.string(),
      emailLabel: z.string(),
      linkedinLabel: z.string(),
      githubLabel: z.string(),
      whatsappLabel: z.string(),
      cv: z.string(),
      booking: z.string(),
      bookingHint: z.string(),
      cvPending: z.string(),
      subject: z.string(),
    }),
    request: z.object({
      title: z.string(),
      intro: z.string(),
      steps: z.array(z.string()).length(4),
      categoryLabel: z.string(),
      typeLabel: z.string(),
      pickService: z.string(),
      pickType: z.string(),
      stageLabel: z.string(),
      descLabel: z.string(),
      descPlaceholder: z.string(),
      linkLabel: z.string(),
      linkHint: z.string(),
      featuresLabel: z.string(),
      budgetLabel: z.string(),
      timelineLabel: z.string(),
      nameLabel: z.string(),
      orgLabel: z.string(),
      emailLabel: z.string(),
      contactLabel: z.string(),
      phoneLabel: z.string(),
      phoneHint: z.string(),
      optional: z.string(),
      next: z.string(),
      back: z.string(),
      submit: z.string(),
      mailtoNote: z.string(),
      sentTitle: z.string(),
      sentText: z.string(),
      newRequest: z.string(),
      subject: z.string(),
    }),
    calc: z.object({
      title: z.string(),
      intro: z.string(),
      hours: z.string(),
      people: z.string(),
      share: z.string(),
      resultLabel: z.string(),
      hoursUnit: z.string(),
      daysPrefix: z.string(),
      daysUnit: z.string(),
      cta: z.string(),
      note: z.string(),
    }),
    faq: z.object({ title: z.string(), items: z.array(z.object({ q: z.string(), a: z.string() })) }),
    pwa: z.object({ install: z.string() }),
    consent: z.object({
      title: z.string(),
      text: z.string(),
      more: z.string(),
      accept: z.string(),
      decline: z.string(),
      reset: z.string(),
    }),
    landing: z.object({
      includesTitle: z.string(),
      projectsTitle: z.string(),
      faqTitle: z.string(),
      formTitle: z.string(),
      whatsapp: z.string(),
      whatsappText: z.string(),
      or: z.string(),
      requestCta: z.string(),
      pricing: z.string(),
    }),
    privacy: z.object({
      title: z.string(),
      intro: z.string(),
      updated: z.string(),
      sections: z.array(
        z.object({
          icon: z.enum(['files', 'send', 'user-check', 'shield', 'clock']),
          title: z.string(),
          points: z.array(z.string()),
          // Shown instead of `points` once the forms send directly (Turnstile key set).
          pointsDirect: z.array(z.string()).optional(),
          // Shown instead of `points` once the Google tag is configured (settings.yaml googleTag).
          pointsTracking: z.array(z.string()).optional(),
        }),
      ),
      contactText: z.string(),
      contactCta: z.string(),
      formNote: z.string(),
      formLink: z.string(),
    }),
    footer: z.object({ tagline: z.string(), rights: z.string(), privacy: z.string() }),
    notFound: z.object({ title: z.string(), text: z.string(), back: z.string() }),
  }),
});

const settings = defineCollection({
  loader: glob({ pattern: 'settings.yaml', base: './src/content' }),
  schema: z.object({
    email: z.string(),
    linkedin: z.string(),
    github: z.string(),
    turnstileSiteKey: z.string(),
    cv: z.object({ ar: z.string(), en: z.string() }),
    // Optional link to a booking page (e.g. a Google Calendar appointment schedule); empty hides the button.
    booking: z.union([z.literal(''), z.url()]),
    photo: z.string(),
    // WhatsApp number in international form, digits only (e.g. 9665…); empty hides the WhatsApp buttons.
    whatsapp: z.string().regex(/^\d*$/),
    // Freelance document number shown on the packages page; empty hides the line.
    freelanceDoc: z.string().regex(/^[\w-]*$/),
    // Google tag IDs; all empty = no tag, no consent banner. Public IDs, not secrets.
    googleTag: z.object({
      ga4: z.string().regex(/^(G-[A-Z0-9]+)?$/),
      ads: z.string().regex(/^(AW-\d+)?$/),
      leadLabel: z.string().regex(/^[\w-]*$/),
      contactLabel: z.string().regex(/^[\w-]*$/),
    }),
  }),
});

export const collections = { services, packages, projects, site, settings, landing };
