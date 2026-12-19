-- Applied by Claude 19 Dec (planning chat, after a dry run that matched every prediction); read back by the builder 19 Dec. Build 20, Part 3, item 3: nobody signed in or signed out can empty a table.
-- Found 18 Dec: signed-in people (authenticated) held the database's "empty the table" right (TRUNCATE) on
-- coach_ended and my_exercises, the two tables made since the project's default rights for new tables began handing
-- it out (pg_default_acl: tables made by postgres give authenticated arwdDxtm, D being TRUNCATE). Signed out (anon)
-- held it on none. Row rules never apply to TRUNCATE, so it went past them.
-- This takes the right from both, on every table in public, and from the defaults for tables made later, so a new
-- table never hands it out again. Every other right is left exactly as it is (reading, adding, changing, deleting
-- rows stay as each table's own rules say). The planning chat applies it.
-- Dry run: 2026-12-18-no-truncate.dryrun.sql (rolled back, counts beside predictions).
revoke truncate on all tables in schema public from anon, authenticated;
alter default privileges for role postgres in schema public revoke truncate on tables from anon, authenticated;
