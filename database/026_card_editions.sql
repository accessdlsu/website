ALTER TABLE members ADD COLUMN card_edition TEXT CHECK (card_edition IN ('Old Member','New Member','Honorary Member'));
ALTER TABLE officers ADD COLUMN publish_card INTEGER NOT NULL DEFAULT 0 CHECK (publish_card IN (0,1));
