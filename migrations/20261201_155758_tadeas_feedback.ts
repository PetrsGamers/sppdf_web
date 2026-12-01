import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "landing_page" ALTER COLUMN "hero_badge" SET DEFAULT '';
  ALTER TABLE "landing_page" ALTER COLUMN "hero_subtitle" SET DEFAULT 'Jsme Spolek přátel Pedagogické fakulty MUNI. Pořádáme párty, turnaje, ples i benefiční akce v Brně.';
  ALTER TABLE "landing_page" ALTER COLUMN "hero_cta_primary_label" SET DEFAULT 'Zapoj se do spolku';
  ALTER TABLE "landing_page" ALTER COLUMN "calendar_section_end_card_title" SET DEFAULT 'Chystáme další akce';
  ALTER TABLE "landing_page" ALTER COLUMN "calendar_section_end_card_text" SET DEFAULT 'Těšíme se na tebe';
  ALTER TABLE "landing_page" ALTER COLUMN "calendar_section_cta_heading" SET DEFAULT 'Chceš vidět celý program?';
  ALTER TABLE "landing_page" ALTER COLUMN "calendar_section_cta_text" SET DEFAULT 'Všechny akce najdeš v kalendáři.';
  ALTER TABLE "landing_page" ALTER COLUMN "divisions_heading" SET DEFAULT 'Divize našeho spolku';
  ALTER TABLE "landing_page" ALTER COLUMN "divisions_description" SET DEFAULT 'Vyber si, kam se chceš přidat.';
  ALTER TABLE "landing_page" ALTER COLUMN "footer_description" SET DEFAULT 'Spolek přátel Pedagogické fakulty MUNI. Banda studentů, kteří se podílejí na rozvoji PedF MUNI a Brna.';
  ALTER TABLE "landing_page" ALTER COLUMN "footer_copyright" SET DEFAULT '© {rok} Spolek přátel Pedagogické fakulty MUNI. Všechna práva vyhrazena.';
  ALTER TABLE "landing_page" ALTER COLUMN "footer_credit" SET DEFAULT 'Design by SP-PDF IT division';
  ALTER TABLE "landing_page" ALTER COLUMN "seo_title" SET DEFAULT 'SP-PDF | Spolek přátel Pedagogické fakulty MUNI';
  ALTER TABLE "landing_page" ALTER COLUMN "seo_description" SET DEFAULT 'Spolek přátel Pedagogické fakulty MUNI pořádá akce pro studenty, reprezentační ples fakulty a benefiční akce v Brně.';
  ALTER TABLE "about_page" ALTER COLUMN "intro_badge" SET DEFAULT '';
  ALTER TABLE "about_page" ALTER COLUMN "intro_text" SET DEFAULT 'Jsme Spolek přátel Pedagogické fakulty MUNI, banda studentů, kteří se podílejí na rozvoji Pedagogické fakulty MUNI a Brna. Pořádáme akce pro studenty, reprezentační ples fakulty a benefiční akce pro neziskové organizace.';
  ALTER TABLE "about_page" ALTER COLUMN "team_description" SET DEFAULT 'Poznej lidi, kteří spolek vedou.';
  ALTER TABLE "about_page" ALTER COLUMN "seo_title" SET DEFAULT 'O nás | SP-PDF';
  ALTER TABLE "calendar_page" ALTER COLUMN "texts_select_day_text" SET DEFAULT 'Vyber si den v kalendáři.';
  ALTER TABLE "calendar_page" ALTER COLUMN "seo_title" SET DEFAULT 'Kalendář akcí | SP-PDF';
  ALTER TABLE "site_settings" ALTER COLUMN "site_name" SET DEFAULT 'SP-PDF';
  ALTER TABLE "site_settings" ALTER COLUMN "seo_default_title" SET DEFAULT 'SP-PDF | Spolek přátel Pedagogické fakulty MUNI';
  ALTER TABLE "site_settings" ALTER COLUMN "seo_default_description" SET DEFAULT 'Spolek přátel Pedagogické fakulty MUNI pořádá akce pro studenty, reprezentační ples fakulty a benefiční akce v Brně.';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "landing_page" ALTER COLUMN "hero_badge" SET DEFAULT 'Spolek přátel pedagogické fakulty';
  ALTER TABLE "landing_page" ALTER COLUMN "hero_subtitle" DROP DEFAULT;
  ALTER TABLE "landing_page" ALTER COLUMN "hero_cta_primary_label" SET DEFAULT 'Zapojte se do spolku';
  ALTER TABLE "landing_page" ALTER COLUMN "calendar_section_end_card_title" SET DEFAULT 'Připravujeme pro vás další akce';
  ALTER TABLE "landing_page" ALTER COLUMN "calendar_section_end_card_text" SET DEFAULT 'Těšíme se na vás příští semestr';
  ALTER TABLE "landing_page" ALTER COLUMN "calendar_section_cta_heading" SET DEFAULT 'Zajímá vás kompletní program?';
  ALTER TABLE "landing_page" ALTER COLUMN "calendar_section_cta_text" SET DEFAULT 'Podívejte se na všechny plánované akce v našem interaktivním kalendáři.';
  ALTER TABLE "landing_page" ALTER COLUMN "divisions_heading" SET DEFAULT 'Sekce našeho spolku';
  ALTER TABLE "landing_page" ALTER COLUMN "divisions_description" SET DEFAULT 'Vyberte si oblast, která vás zajímá, a staňte se součástí týmu SPPDF.';
  ALTER TABLE "landing_page" ALTER COLUMN "footer_description" SET DEFAULT 'Spolek přátel pedagogické fakulty MUNI. Banda studentů, kteří se podílejí na rozvoji PedF MUNI a Brna.';
  ALTER TABLE "landing_page" ALTER COLUMN "footer_copyright" SET DEFAULT '© {rok} Spolek přátel pedagogické fakulty. Všechna práva vyhrazena.';
  ALTER TABLE "landing_page" ALTER COLUMN "footer_credit" SET DEFAULT 'Design by SPPDF Creative Team';
  ALTER TABLE "landing_page" ALTER COLUMN "seo_title" SET DEFAULT 'SPPDF | Spolek přátel pedagogické fakulty';
  ALTER TABLE "landing_page" ALTER COLUMN "seo_description" SET DEFAULT 'Spolek přátel pedagogické fakulty MUNI pořádá akce pro studenty, reprezentační ples fakulty a benefiční akce v Brně.';
  ALTER TABLE "about_page" ALTER COLUMN "intro_badge" SET DEFAULT 'Kdo jsme';
  ALTER TABLE "about_page" ALTER COLUMN "intro_text" SET DEFAULT 'Jsme Spolek přátel pedagogické fakulty MUNI, banda studentů, kteří se podílejí na rozvoji Pedagogické fakulty MUNI a Brna. Pořádáme akce pro studenty, reprezentační ples fakulty a benefiční akce pro neziskové organizace.';
  ALTER TABLE "about_page" ALTER COLUMN "team_description" SET DEFAULT 'Poznejte lidi, kteří stojí za chodem spolku a organizují aktivity pro celou fakultu.';
  ALTER TABLE "about_page" ALTER COLUMN "seo_title" SET DEFAULT 'O nás | SPPDF';
  ALTER TABLE "calendar_page" ALTER COLUMN "texts_select_day_text" SET DEFAULT 'Vyberte den v kalendáři pro zobrazení událostí.';
  ALTER TABLE "calendar_page" ALTER COLUMN "seo_title" SET DEFAULT 'Kalendář akcí | SPPDF';
  ALTER TABLE "site_settings" ALTER COLUMN "site_name" SET DEFAULT 'SPPDF';
  ALTER TABLE "site_settings" ALTER COLUMN "seo_default_title" SET DEFAULT 'SPPDF | Spolek přátel pedagogické fakulty';
  ALTER TABLE "site_settings" ALTER COLUMN "seo_default_description" SET DEFAULT 'Spolek přátel pedagogické fakulty MUNI pořádá akce pro studenty, reprezentační ples fakulty a benefiční akce v Brně.';`)
}
