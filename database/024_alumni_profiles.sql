ALTER TABLE alumni ADD COLUMN profile TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(profile));
