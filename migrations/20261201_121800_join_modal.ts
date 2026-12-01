import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

const OLD_COPYRIGHT = '© 2024 Spolek přátel pedagogické fakulty. Všechna práva vyhrazena.'
const NEW_COPYRIGHT = '© {rok} Spolek přátel pedagogické fakulty. Všechna práva vyhrazena.'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "landing_page" ALTER COLUMN "hero_cta_primary_link" SET DEFAULT '#nabor';
  ALTER TABLE "landing_page" ALTER COLUMN "nav_cta_label" SET DEFAULT '';
  ALTER TABLE "about_page" ALTER COLUMN "cta_primary_link" SET DEFAULT '#nabor';
  ALTER TABLE "landing_page" ADD COLUMN "join_modal_heading" varchar DEFAULT 'Chceš se k nám přidat?';
  ALTER TABLE "landing_page" ADD COLUMN "join_modal_text" varchar DEFAULT 'Nové členy nabíráme vždy před začátkem semestru. Sleduj náš Instagram, ať ti nic neunikne.';
  ALTER TABLE "landing_page" ADD COLUMN "join_modal_button_label" varchar DEFAULT 'Sledovat Instagram';
  ALTER TABLE "landing_page" ADD COLUMN "join_modal_button_link" varchar DEFAULT 'https://www.instagram.com/sppdf_muni/';`)

  // Saved homepage content changes only where it still holds the value this release replaces.
  await db.execute(
    sql`UPDATE "landing_page" SET "nav_cta_label" = '' WHERE "nav_cta_label" = 'Členský portál'`,
  )
  await db.execute(
    sql`UPDATE "landing_page" SET "hero_cta_primary_link" = '#nabor' WHERE "hero_cta_primary_link" = '#' AND "hero_cta_primary_label" = 'Zapojte se do spolku'`,
  )
  await db.execute(
    sql`UPDATE "landing_page" SET "footer_copyright" = ${NEW_COPYRIGHT} WHERE "footer_copyright" = ${OLD_COPYRIGHT}`,
  )
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(
    sql`UPDATE "landing_page" SET "footer_copyright" = ${OLD_COPYRIGHT} WHERE "footer_copyright" = ${NEW_COPYRIGHT}`,
  )
  await db.execute(
    sql`UPDATE "landing_page" SET "hero_cta_primary_link" = '#' WHERE "hero_cta_primary_link" = '#nabor' AND "hero_cta_primary_label" = 'Zapojte se do spolku'`,
  )
  await db.execute(
    sql`UPDATE "landing_page" SET "nav_cta_label" = 'Členský portál' WHERE "nav_cta_label" = ''`,
  )

  await db.execute(sql`
   ALTER TABLE "landing_page" ALTER COLUMN "hero_cta_primary_link" SET DEFAULT '#';
  ALTER TABLE "landing_page" ALTER COLUMN "nav_cta_label" SET DEFAULT 'Přidat se';
  ALTER TABLE "about_page" ALTER COLUMN "cta_primary_link" SET DEFAULT '#';
  ALTER TABLE "landing_page" DROP COLUMN "join_modal_heading";
  ALTER TABLE "landing_page" DROP COLUMN "join_modal_text";
  ALTER TABLE "landing_page" DROP COLUMN "join_modal_button_label";
  ALTER TABLE "landing_page" DROP COLUMN "join_modal_button_link";`)
}
