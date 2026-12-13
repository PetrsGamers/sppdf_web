/** Default values of the "Nastavení webu" global. Also imported by client components. */
export const siteDefaults = {
  siteName: 'SP-PDF',
  logoUrl: '/logo-sppdf.svg',
  faviconUrl: '/favicon-sppdf.png',
  seo: {
    defaultTitle: 'SP-PDF | Spolek přátel Pedagogické fakulty MUNI',
    defaultDescription:
      'Spolek přátel Pedagogické fakulty MUNI pořádá akce pro studenty, reprezentační ples fakulty a benefiční akce v Brně.',
  },
  notFound: {
    heading: '404',
    text: 'Tato stránka neexistuje nebo byla přesunuta.',
    buttonLabel: 'Zpět na hlavní stránku',
  },
} as const
