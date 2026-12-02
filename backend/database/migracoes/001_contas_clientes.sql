BEGIN;

ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS telefone VARCHAR(20);

ALTER TABLE usuarios DROP CONSTRAINT IF EXISTS usuarios_papel_check;
ALTER TABLE usuarios ADD CONSTRAINT usuarios_papel_check CHECK (papel IN ('admin', 'corretor', 'cliente'));
ALTER TABLE usuarios ALTER COLUMN papel SET DEFAULT 'cliente';

COMMIT;
