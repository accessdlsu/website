-- Insert ACCESS DLSU Officers into the database
INSERT INTO officers (email, name, position) VALUES 
('access@dlsu.edu.ph', 'ACCESS DLSU', 'Organization Email')
ON CONFLICT(email) DO UPDATE SET
    name = excluded.name,
    position = excluded.position;