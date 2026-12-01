import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "landing_page_divisions_items" ALTER COLUMN "link_label" SET DEFAULT 'Chci se přidat';
  ALTER TABLE "landing_page_divisions_items" ALTER COLUMN "link_url" SET DEFAULT '#nabor';
  ALTER TABLE "landing_page" ALTER COLUMN "hero_cta_secondary_label" SET DEFAULT 'Více o nás';
  ALTER TABLE "landing_page" ALTER COLUMN "hero_cta_secondary_link" SET DEFAULT '/aboutus';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "landing_page_divisions_items" ALTER COLUMN "link_label" SET DEFAULT 'Zjistit více';
  ALTER TABLE "landing_page_divisions_items" ALTER COLUMN "link_url" SET DEFAULT '#';
  ALTER TABLE "landing_page" ALTER COLUMN "hero_cta_secondary_label" SET DEFAULT 'Naše vize';
  ALTER TABLE "landing_page" ALTER COLUMN "hero_cta_secondary_link" SET DEFAULT '#';`)
}
