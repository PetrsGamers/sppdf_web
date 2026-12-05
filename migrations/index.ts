import * as migration_20261112_202435_baseline from './20261112_202435_baseline';
import * as migration_20261112_204942_release_content_and_payload_3_93 from './20261112_204942_release_content_and_payload_3_93';
import * as migration_20261125_190446_facebook_event_id from './20261125_190446_facebook_event_id';
import * as migration_20261125_194952_event_image_and_facebook_button from './20261125_194952_event_image_and_facebook_button';
import * as migration_20261201_120327_about_texts from './20261201_120327_about_texts';
import * as migration_20261201_121800_join_modal from './20261201_121800_join_modal';
import * as migration_20261201_124225_milestone_photos from './20261201_124225_milestone_photos';
import * as migration_20261201_125033_homepage_link_defaults from './20261201_125033_homepage_link_defaults';
import * as migration_20261201_155758_tadeas_feedback from './20261201_155758_tadeas_feedback';
import * as migration_20261201_202154_remove_template_collections from './20261201_202154_remove_template_collections';
import * as migration_20261205_102215_media_cloud_storage_fields from './20261205_102215_media_cloud_storage_fields';

export const migrations = [
  {
    up: migration_20261112_202435_baseline.up,
    down: migration_20261112_202435_baseline.down,
    name: '20261112_202435_baseline',
  },
  {
    up: migration_20261112_204942_release_content_and_payload_3_93.up,
    down: migration_20261112_204942_release_content_and_payload_3_93.down,
    name: '20261112_204942_release_content_and_payload_3_93',
  },
  {
    up: migration_20261125_190446_facebook_event_id.up,
    down: migration_20261125_190446_facebook_event_id.down,
    name: '20261125_190446_facebook_event_id',
  },
  {
    up: migration_20261125_194952_event_image_and_facebook_button.up,
    down: migration_20261125_194952_event_image_and_facebook_button.down,
    name: '20261125_194952_event_image_and_facebook_button',
  },
  {
    up: migration_20261201_120327_about_texts.up,
    down: migration_20261201_120327_about_texts.down,
    name: '20261201_120327_about_texts',
  },
  {
    up: migration_20261201_121800_join_modal.up,
    down: migration_20261201_121800_join_modal.down,
    name: '20261201_121800_join_modal',
  },
  {
    up: migration_20261201_124225_milestone_photos.up,
    down: migration_20261201_124225_milestone_photos.down,
    name: '20261201_124225_milestone_photos',
  },
  {
    up: migration_20261201_125033_homepage_link_defaults.up,
    down: migration_20261201_125033_homepage_link_defaults.down,
    name: '20261201_125033_homepage_link_defaults',
  },
  {
    up: migration_20261201_155758_tadeas_feedback.up,
    down: migration_20261201_155758_tadeas_feedback.down,
    name: '20261201_155758_tadeas_feedback',
  },
  {
    up: migration_20261201_202154_remove_template_collections.up,
    down: migration_20261201_202154_remove_template_collections.down,
    name: '20261201_202154_remove_template_collections',
  },
  {
    up: migration_20261205_102215_media_cloud_storage_fields.up,
    down: migration_20261205_102215_media_cloud_storage_fields.down,
    name: '20261205_102215_media_cloud_storage_fields'
  },
];
