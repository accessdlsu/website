CREATE TABLE place_pixels_expanded (
  x INTEGER NOT NULL CHECK (x BETWEEN 0 AND 2999),
  y INTEGER NOT NULL CHECK (y BETWEEN 0 AND 1999),
  color INTEGER NOT NULL CHECK (color > 0),
  PRIMARY KEY (y, x)
) WITHOUT ROWID;

INSERT INTO place_pixels_expanded (x, y, color)
SELECT x, y, color FROM place_pixels;

DROP TABLE place_pixels;
ALTER TABLE place_pixels_expanded RENAME TO place_pixels;
