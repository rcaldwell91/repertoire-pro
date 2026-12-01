-- Robert, 1 Dec: save each step of Practise a line as a result, "the step,
-- the line, the song, both times through", the same way Train saves results,
-- so they count in the singer's progress and a linked coach can read them
-- like other results. Approved on 27 Nov's held item.
--
-- A result already has its kind, label, score, out of and % (Train's), so a
-- step's right notes over both times through go there. What only Practise
-- a line has (the song, which line and where, the step, the sound, and each
-- time through's own %) goes in one new column, empty for every other
-- result. The smallest change that holds it: one column, optional, an
-- object of at most 2000 characters. Nothing else changes: no row is
-- touched, and who can read or write results stays exactly as it was
-- (rs_ins: only the singer writes their own; rs_read: the singer, and a
-- coach who teaches them, read them).
alter table public.results add column if not exists details jsonb
  constraint results_details_check check (details is null or (jsonb_typeof(details) = 'object' and octet_length(details::text) <= 2000));
