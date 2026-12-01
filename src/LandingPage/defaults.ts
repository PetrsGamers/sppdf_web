/**
 * Default content of the "Hlavní stránka" global.
 *
 * Used both as `defaultValue` in the global config and as the fallback in the (landing)
 * components, so the text only lives in one place. Keep this file free of server-only imports –
 * it is also imported by client components.
 */
/** A link with this target opens the recruitment dialog (JoinModal) instead of navigating. */
export const JOIN_LINK = '#nabor'

export const landingDefaults = {
  nav: {
    links: [
      { label: 'Domů', url: '/' },
      { label: 'O nás', url: '/aboutus' },
      { label: 'Kalendář', url: '/calendar' },
    ],
    ctaLabel: '',
    ctaLink: '#',
  },
  hero: {
    badge: '',
    headline: 'Zažij ten správný {{studentský}} život',
    subtitle:
      'Jsme Spolek přátel Pedagogické fakulty MUNI. Pořádáme párty, turnaje, ples i benefiční akce v Brně.',
    ctaPrimary: { label: 'Zapoj se do spolku', link: JOIN_LINK },
    ctaSecondary: { label: 'Více o nás', link: '/aboutus' },
    /**
     * Shown only while no hero image is uploaded in the admin. Hotlinked mock-up asset –
     * upload a real photo in "Hlavní stránka → Úvodní blok" to stop using it.
     */
    fallbackImageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCNnfMFHT1LBJeSErjbGdWY56q0TOGL-n_PEyDpmnnoqcAG07pU8Pk8-bXC4NKF7iC4BKiyitAOhuZRESKWfdXUjOGdkH6w6ydTb_OcROggbHzr8C2KoLMwvbM87Tmy5vM0ZnQ8PfDqv9N_47mTJN1VklDliNVYx7DW2zpJiFAz7yDYT7fDido59YVkITGNU1cMG0bxLc5bDsU-WwJmawtzuZDsaky3FLQdKXvx_1jS84FVGcTlsTqmh0YECGMUq6m1vaMIdZ3FfvIy',
    imageAlt: 'Ilustrační fotografie SP-PDF',
  },
  ribbon: {
    items: ['Beerpong', 'Reprezentační ples fakulty', 'Vše za 25', 'Teambuilding', 'Pivo Proud'],
  },
  calendarSection: {
    heading: 'Kalendář událostí',
    description: 'Párty, pub quizy, turnaje, ples i benefiční akce. Podívej se, co chystáme.',
    endCardTitle: 'Chystáme další akce',
    endCardText: 'Těšíme se na tebe',
    ctaHeading: 'Chceš vidět celý program?',
    ctaText: 'Všechny akce najdeš v kalendáři.',
    ctaButtonLabel: 'Prohlédnout celý měsíc',
    ctaButtonLink: '/calendar',
  },
  divisions: {
    heading: 'Divize našeho spolku',
    description: 'Vyber si, kam se chceš přidat.',
    linkLabel: 'Chci se přidat',
    linkUrl: JOIN_LINK,
  },
  footer: {
    description:
      'Spolek přátel Pedagogické fakulty MUNI. Banda studentů, kteří se podílejí na rozvoji PedF MUNI a Brna.',
    socialLinks: [
      { icon: 'groups', label: 'Facebook', url: 'https://www.facebook.com/sppdfmuni' },
      { icon: 'photo_camera', label: 'Instagram', url: 'https://www.instagram.com/sppdf_muni/' },
    ],
    linkColumns: [
      {
        heading: 'Rychlé odkazy',
        links: [
          { label: 'O nás', url: '/aboutus' },
          { label: 'Události', url: '/calendar' },
          { label: 'Staň se členem', url: JOIN_LINK },
        ],
      },
      {
        heading: 'Kontakt',
        links: [{ label: 'sppdfmuni@gmail.com', url: 'mailto:sppdfmuni@gmail.com' }],
      },
    ],
    copyright: '© {rok} Spolek přátel Pedagogické fakulty MUNI. Všechna práva vyhrazena.',
    credit: 'Design by SP-PDF IT division',
  },
  joinModal: {
    heading: 'Chceš se k nám přidat?',
    text: 'Nové členy nabíráme vždy před začátkem semestru. Sleduj náš Instagram, ať ti nic neunikne.',
    buttonLabel: 'Sledovat Instagram',
    buttonLink: 'https://www.instagram.com/sppdf_muni/',
  },
  seo: {
    title: 'SP-PDF | Spolek přátel Pedagogické fakulty MUNI',
    description:
      'Spolek přátel Pedagogické fakulty MUNI pořádá akce pro studenty, reprezentační ples fakulty a benefiční akce v Brně.',
  },
} as const
