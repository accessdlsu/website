CREATE TABLE place_changes (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  x INTEGER NOT NULL,
  y INTEGER NOT NULL,
  color INTEGER NOT NULL,
  UNIQUE (y, x)
);

INSERT INTO place_changes (x, y, color) SELECT x, y, color FROM place_pixels;

CREATE TRIGGER place_pixels_insert AFTER INSERT ON place_pixels BEGIN
  INSERT OR REPLACE INTO place_changes (x, y, color) VALUES (NEW.x, NEW.y, NEW.color);
END;

CREATE TRIGGER place_pixels_update AFTER UPDATE ON place_pixels BEGIN
  INSERT OR REPLACE INTO place_changes (x, y, color)
    SELECT OLD.x, OLD.y, 0 WHERE OLD.x <> NEW.x OR OLD.y <> NEW.y;
  INSERT OR REPLACE INTO place_changes (x, y, color) VALUES (NEW.x, NEW.y, NEW.color);
END;

CREATE TRIGGER place_pixels_delete AFTER DELETE ON place_pixels BEGIN
  INSERT OR REPLACE INTO place_changes (x, y, color) VALUES (OLD.x, OLD.y, 0);
END;
