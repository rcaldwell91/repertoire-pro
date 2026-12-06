-- 6 Dec 2026 (Big build 6, Part 3, decided by Robert 4 Dec): the AI's daily
-- default is 50 calls per person per day (was 40). Plans (3 a day) and the
-- burst (6 a minute) are unchanged. All three stay changeable on the Team
-- screen (set_ai_limits). The smallest change: the default and the one row.
alter table public.ai_settings alter column daily_calls set default 50;
update public.ai_settings set daily_calls = 50, updated_at = now() where id = 1 and daily_calls = 40;
