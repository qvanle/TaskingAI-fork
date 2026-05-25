-- Remove tenant-based schema pieces and restore single-project keys.

-- model
ALTER TABLE IF EXISTS model DROP CONSTRAINT IF EXISTS model_pkey;
DROP INDEX IF EXISTS model_tenant_created_timestamp_idx;
ALTER TABLE IF EXISTS model DROP COLUMN IF EXISTS tenant_id CASCADE;
ALTER TABLE IF EXISTS model ADD CONSTRAINT model_pkey PRIMARY KEY (model_id);

-- apikey
ALTER TABLE IF EXISTS apikey DROP CONSTRAINT IF EXISTS apikey_pkey;
DROP INDEX IF EXISTS apikey_tenant_created_timestamp_idx;
ALTER TABLE IF EXISTS apikey DROP COLUMN IF EXISTS tenant_id CASCADE;
ALTER TABLE IF EXISTS apikey ADD CONSTRAINT apikey_pkey PRIMARY KEY (apikey_id);

-- action
ALTER TABLE IF EXISTS action DROP CONSTRAINT IF EXISTS action_pkey;
DROP INDEX IF EXISTS action_tenant_created_timestamp_idx;
ALTER TABLE IF EXISTS action DROP COLUMN IF EXISTS tenant_id CASCADE;
ALTER TABLE IF EXISTS action ADD CONSTRAINT action_pkey PRIMARY KEY (action_id);

-- collection
ALTER TABLE IF EXISTS collection DROP CONSTRAINT IF EXISTS collection_pkey;
DROP INDEX IF EXISTS collection_tenant_created_timestamp_idx;
ALTER TABLE IF EXISTS collection DROP COLUMN IF EXISTS tenant_id CASCADE;
ALTER TABLE IF EXISTS collection ADD CONSTRAINT collection_pkey PRIMARY KEY (collection_id);

-- assistant
ALTER TABLE IF EXISTS assistant DROP CONSTRAINT IF EXISTS assistant_pkey;
DROP INDEX IF EXISTS assistant_tenant_created_timestamp_idx;
ALTER TABLE IF EXISTS assistant DROP COLUMN IF EXISTS tenant_id CASCADE;
ALTER TABLE IF EXISTS assistant ADD CONSTRAINT assistant_pkey PRIMARY KEY (assistant_id);

-- composite tables
ALTER TABLE IF EXISTS record DROP CONSTRAINT IF EXISTS record_pkey;
DROP INDEX IF EXISTS record_tenant_collection_id_created_timestamp_idx;
ALTER TABLE IF EXISTS record DROP COLUMN IF EXISTS tenant_id CASCADE;
ALTER TABLE IF EXISTS record ADD CONSTRAINT record_pkey PRIMARY KEY (collection_id, record_id);

ALTER TABLE IF EXISTS chat DROP CONSTRAINT IF EXISTS chat_pkey;
DROP INDEX IF EXISTS chat_tenant_assistant_id_created_timestamp_idx;
ALTER TABLE IF EXISTS chat DROP COLUMN IF EXISTS tenant_id CASCADE;
ALTER TABLE IF EXISTS chat ADD CONSTRAINT chat_pkey PRIMARY KEY (assistant_id, chat_id);

ALTER TABLE IF EXISTS message DROP CONSTRAINT IF EXISTS message_pkey;
DROP INDEX IF EXISTS message_tenant_assistant_chat_id_created_timestamp_idx;
ALTER TABLE IF EXISTS message DROP COLUMN IF EXISTS tenant_id CASCADE;
ALTER TABLE IF EXISTS message ADD CONSTRAINT message_pkey PRIMARY KEY (assistant_id, chat_id, message_id);
