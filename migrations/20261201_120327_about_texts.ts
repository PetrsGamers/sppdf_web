import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

const landingTexts = [
  {
    column: 'calendar_section_description',
    old: 'Sledujte, co připravujeme na Pedagogické fakultě. Od neformálních setkání po odborné přednášky.',
    new: 'Párty, pub quizy, turnaje, ples i benefiční akce. Podívej se, co chystáme.',
  },
  {
    column: 'footer_description',
    old: 'Spolek přátel pedagogické fakulty je nezávislá organizace propojující generace učitelů a studentů v srdci naší univerzity.',
    new: 'Spolek přátel pedagogické fakulty MUNI. Banda studentů, kteří se podílejí na rozvoji PedF MUNI a Brna.',
  },
  {
    column: 'seo_description',
    old: 'Jsme komunita, která propojuje studenty a pedagogy. Tvoříme prostředí pro sdílení zkušeností a radosti z učitelského povolání.',
    new: 'Spolek přátel pedagogické fakulty MUNI pořádá akce pro studenty, reprezentační ples fakulty a benefiční akce v Brně.',
  },
]

const leadership = [
  { name: 'Klára Štěpánová', role: 'Předsedkyně' },
  { name: 'Šárka Skládaná', role: 'Místopředsedkyně' },
  { name: 'Václav Pobořil', role: 'PR vedoucí' },
  { name: 'Anežka Štrbová', role: 'HR vedoucí' },
  { name: 'Agáta Dušková', role: 'Pokladník' },
]

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "landing_page" ALTER COLUMN "calendar_section_description" SET DEFAULT 'Párty, pub quizy, turnaje, ples i benefiční akce. Podívej se, co chystáme.';
  ALTER TABLE "landing_page" ALTER COLUMN "footer_description" SET DEFAULT 'Spolek přátel pedagogické fakulty MUNI. Banda studentů, kteří se podílejí na rozvoji PedF MUNI a Brna.';
  ALTER TABLE "landing_page" ALTER COLUMN "seo_description" SET DEFAULT 'Spolek přátel pedagogické fakulty MUNI pořádá akce pro studenty, reprezentační ples fakulty a benefiční akce v Brně.';
  ALTER TABLE "about_page" ALTER COLUMN "intro_text" SET DEFAULT 'Jsme Spolek přátel pedagogické fakulty MUNI, banda studentů, kteří se podílejí na rozvoji Pedagogické fakulty MUNI a Brna. Pořádáme akce pro studenty, reprezentační ples fakulty a benefiční akce pro neziskové organizace.';
  ALTER TABLE "about_page" ALTER COLUMN "cta_heading" SET DEFAULT 'Chceš chystat akce s námi?';
  ALTER TABLE "about_page" ALTER COLUMN "cta_text" SET DEFAULT 'Přidej se do některé z našich divizí.';
  ALTER TABLE "site_settings" ALTER COLUMN "seo_default_description" SET DEFAULT 'Spolek přátel pedagogické fakulty MUNI pořádá akce pro studenty, reprezentační ples fakulty a benefiční akce v Brně.';`)

  // Saved homepage content is only replaced where it still holds the old placeholder, so text
  // an editor has changed in the admin since is left alone.
  for (const text of landingTexts) {
    await db.execute(
      sql`UPDATE "landing_page" SET ${sql.identifier(text.column)} = ${text.new} WHERE ${sql.identifier(text.column)} = ${text.old}`,
    )
  }
  await db.execute(
    sql`DELETE FROM "landing_page_divisions_items" WHERE "title" = 'IT divize' AND btrim("description") = 'pociteca a web'`,
  )

  await db.execute(sql`DELETE FROM "team_members" WHERE "name" = 'Peta Hybl' AND "role" = 'Borec'`)
  for (const [index, member] of leadership.entries()) {
    await db.execute(
      sql`INSERT INTO "team_members" ("name", "role", "order")
          SELECT ${member.name}, ${member.role}, ${index + 1}
          WHERE NOT EXISTS (SELECT 1 FROM "team_members" WHERE "name" = ${member.name})`,
    )
  }
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  for (const member of leadership) {
    await db.execute(
      sql`DELETE FROM "team_members" WHERE "name" = ${member.name} AND "role" = ${member.role}`,
    )
  }

  for (const text of landingTexts) {
    await db.execute(
      sql`UPDATE "landing_page" SET ${sql.identifier(text.column)} = ${text.old} WHERE ${sql.identifier(text.column)} = ${text.new}`,
    )
  }

  await db.execute(sql`
   ALTER TABLE "landing_page" ALTER COLUMN "calendar_section_description" SET DEFAULT 'Sledujte, co připravujeme na Pedagogické fakultě. Od neformálních setkání po odborné přednášky.';
  ALTER TABLE "landing_page" ALTER COLUMN "footer_description" SET DEFAULT 'Spolek přátel pedagogické fakulty je nezávislá organizace propojující generace učitelů a studentů v srdci naší univerzity.';
  ALTER TABLE "landing_page" ALTER COLUMN "seo_description" SET DEFAULT 'Jsme komunita, která propojuje studenty a pedagogy. Tvoříme prostředí pro sdílení zkušeností a radosti z učitelského povolání.';
  ALTER TABLE "about_page" ALTER COLUMN "intro_text" SET DEFAULT 'Jsme Spolek přátel pedagogické fakulty — komunita studentů, absolventů a pedagogů, kteří věří v sílu vzdělávání a společného růstu.';
  ALTER TABLE "about_page" ALTER COLUMN "cta_heading" SET DEFAULT 'Chceš měnit fakultu s námi?';
  ALTER TABLE "about_page" ALTER COLUMN "cta_text" SET DEFAULT 'Přidej se k SPPDF a staň se součástí komunity, která formuje budoucnost pedagogické fakulty.';
  ALTER TABLE "site_settings" ALTER COLUMN "seo_default_description" SET DEFAULT 'Jsme komunita, která propojuje studenty a pedagogy. Tvoříme prostředí pro sdílení zkušeností a radosti z učitelského povolání.';`)
}
