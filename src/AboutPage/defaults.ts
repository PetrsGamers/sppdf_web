import { JOIN_LINK } from '@/LandingPage/defaults'

/**
 * Default content of the "Stránka O nás" global (the text that used to be hardcoded in
 * src/app/(landing)/aboutus/page.tsx). Used as `defaultValue` and as component fallback.
 */
export const aboutDefaults = {
  intro: {
    badge: 'Kdo jsme',
    headline: 'O {{nás}}',
    text: 'Jsme Spolek přátel pedagogické fakulty MUNI, banda studentů, kteří se podílejí na rozvoji Pedagogické fakulty MUNI a Brna. Pořádáme akce pro studenty, reprezentační ples fakulty a benefiční akce pro neziskové organizace.',
    storyLinkLabel: 'Náš příběh',
  },
  features: {
    items: [
      {
        icon: 'celebration',
        title: 'Akce pro studenty',
        description:
          'Každý semestr chystáme párty, pub quizy, turnaje, workshopy a vlastní Beerpong ligu.',
      },
      {
        icon: 'volunteer_activism',
        title: 'Pomáháme',
        description:
          'Výtěžek z benefičních akcí posíláme neziskovkám, například Ratolest Brno, Nadačnímu fondu Krtek nebo spolku Vodicí pes.',
      },
      {
        icon: 'handshake',
        title: 'Propojujeme spolky',
        description:
          'Spolupracujeme se studentskými spolky z brněnských univerzit a pořádáme pro ně společná setkání i soutěže.',
      },
    ],
  },
  history: {
    heading: 'Naše {{historie}}',
    items: [
      {
        year: '2022',
        title: 'Založení spolku',
        description:
          'Spolek vznikl na Pedagogické fakultě MUNI a rozjel vlastní Beerpong ligu, která od té doby běží každý semestr. Na podzim 2026 hrajeme už 10. sezónu.',
      },
      {
        year: '2023',
        title: 'Pivní stezka a charitativní turnaj',
        description:
          'Uspořádali jsme první Brněnskou pivní stezku a se spolkem FUKS charitativní fotbalový turnaj, jehož výtěžek šel Nadačnímu fondu Emil.',
      },
      {
        year: '2024',
        title: 'Propojujeme brněnské spolky',
        description:
          'Na Prýgl jsme pozvali spolky ze všech brněnských univerzit a rozjeli soutěže spolků. Před Vánoci jsme sbírali dárky do sbírky Stromy splněných přání.',
      },
      {
        year: '2025',
        title: 'Reprezentační ples fakulty',
        description:
          'Uspořádali jsme Reprezentační ples Pedagogické fakulty MUNI na téma Magická univerzita v KC Babylon, pod záštitou primátorky Brna.',
      },
      {
        year: 'Dnes',
        title: '50 členů a osm divizí',
        description:
          'Každý rok chystáme přes 20 akcí a ples 2026 se přesunul do většího Bobycentra. Spolek tvoří osm divizí, od eventové po IT.',
      },
    ],
  },
  team: {
    heading: 'Náš {{tým}}',
    description:
      'Poznejte lidi, kteří stojí za chodem spolku a organizují aktivity pro celou fakultu.',
  },
  cta: {
    heading: 'Chceš chystat akce s námi?',
    text: 'Přidej se do některé z našich divizí.',
    primaryLabel: 'Přidej se k nám',
    primaryLink: JOIN_LINK,
    secondaryLabel: 'Prohlédnout akce',
    secondaryLink: '/calendar',
  },
  seo: {
    title: 'O nás | SPPDF',
    description: '',
  },
} as const
