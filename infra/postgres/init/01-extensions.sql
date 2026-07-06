-- Run once on first container start (docker-entrypoint-initdb.d).
-- unaccent: Vietnamese-friendly full-text search (Section 4.3 Readme).
CREATE EXTENSION IF NOT EXISTS unaccent;
CREATE EXTENSION IF NOT EXISTS pg_trgm;
