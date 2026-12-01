import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "about_page_history_items" ADD COLUMN "image_id" integer;
  ALTER TABLE "about_page_history_items" ADD CONSTRAINT "about_page_history_items_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "about_page_history_items_image_idx" ON "about_page_history_items" USING btree ("image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "about_page_history_items" DROP CONSTRAINT "about_page_history_items_image_id_media_id_fk";
  
  DROP INDEX "about_page_history_items_image_idx";
  ALTER TABLE "about_page_history_items" DROP COLUMN "image_id";`)
}
