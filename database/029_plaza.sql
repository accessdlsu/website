ALTER TABLE community_topics ADD COLUMN place TEXT CHECK (
  place IS NULL OR (kind = 'room' AND place IN ('cafe','arcade','campfire'))
  OR (kind = 'thread' AND place IN ('workshop','library','board'))
);
UPDATE community_topics SET place = CASE kind WHEN 'room' THEN 'campfire' ELSE 'board' END
WHERE kind IN ('room','thread');
CREATE INDEX community_places ON community_topics(place, id);

ALTER TABLE community_posts ADD COLUMN reply_to INTEGER REFERENCES community_posts(id) ON DELETE SET NULL;
CREATE INDEX community_parents ON community_posts(reply_to);

CREATE TABLE community_reactions (
  post INTEGER NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
  member TEXT NOT NULL,
  reaction TEXT NOT NULL CHECK (reaction IN ('heart','cheer','star')),
  PRIMARY KEY(post, member)
);
