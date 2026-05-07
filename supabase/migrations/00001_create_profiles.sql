-- Migration: 00001_create_profiles
-- Description: Create profiles table extending Supabase auth.users

CREATE TABLE profiles (
    id          uuid        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name   text        NOT NULL,
    email       text        NOT NULL UNIQUE,
    phone       text,
    role        text        NOT NULL DEFAULT 'agent'
                            CHECK (role IN ('admin', 'agent')),
    avatar_url  text,
    is_active   boolean     NOT NULL DEFAULT true,
    created_at  timestamptz NOT NULL DEFAULT now(),
    updated_at  timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE profiles IS 'User profiles extending Supabase auth.users';
