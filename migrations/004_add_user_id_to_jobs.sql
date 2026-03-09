-- Add user_id to jobs table for multi-user support
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES users(id) ON DELETE CASCADE;

-- Create index for faster user-specific queries
CREATE INDEX IF NOT EXISTS idx_jobs_user_id ON jobs(user_id);

-- Backfill existing jobs to be associated with the first user (if any)
-- This is a safety measure; in production you'd handle this differently
DO $$ 
DECLARE
    first_user_id UUID;
BEGIN
    SELECT id INTO first_user_id FROM users LIMIT 1;
    IF first_user_id IS NOT NULL THEN
        UPDATE jobs SET user_id = first_user_id WHERE user_id IS NULL;
    END IF;
END $$;
