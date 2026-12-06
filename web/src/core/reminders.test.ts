import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { decide, isTime, localNow, REMINDER, WINDOW_MIN, type Sub } from '../../supabase/functions/reminders/logic';

/* Reminders (Big build 6, Part 4): the very lines the server runs */
const at = (iso: string) => new Date(iso);
const sub = (x: Partial<Sub> = {}): Sub => ({ times: ['18:30'], tz: 'America/New_York', enabled: true, last_sent_day: null, ...x });
const never = () => false;

describe('the singer\'s own time', () => {
  it('reads the date and minute in their time zone, and falls back to UTC on a bad one', () => {
    expect(localNow(at('2026-12-06T23:40:00Z'), 'America/New_York')).toEqual({ day: '2026-12-06', minute: 18 * 60 + 40 });
    expect(localNow(at('2026-12-06T23:40:00Z'), 'Asia/Tokyo')).toEqual({ day: '2026-12-07', minute: 8 * 60 + 40 });
    expect(localNow(at('2026-12-06T23:40:00Z'), 'Not/AZone')).toEqual({ day: '2026-12-06', minute: 23 * 60 + 40 });
  });
  it('a time is HH:MM, 24-hour', () => {
    expect(isTime('18:30')).toBe(true);
    expect(isTime('7:30')).toBe(false);
    expect(isTime('24:00')).toBe(false);
  });
});

describe('when a reminder goes', () => {
  it('at the picked time, in their zone, for the window after it, and not before', () => {
    expect(decide(sub(), at('2026-12-06T23:29:00Z'), never)).toEqual({ kind: 'wait' });
    expect(decide(sub(), at('2026-12-06T23:30:00Z'), never)).toEqual({ kind: 'send', day: '2026-12-06' });
    expect(decide(sub(), at('2026-12-06T23:59:00Z'), never)).toEqual({ kind: 'send', day: '2026-12-06' });
    expect(decide(sub(), new Date(at('2026-12-06T23:30:00Z').getTime() + WINDOW_MIN * 60e3), never)).toEqual({ kind: 'wait' });
  });
  it('at most once a day, even with two times', () => {
    const two = sub({ times: ['08:00', '18:30'], last_sent_day: '2026-12-06' });
    expect(decide(two, at('2026-12-06T23:35:00Z'), never)).toEqual({ kind: 'wait' });
    expect(decide({ ...two, last_sent_day: '2026-12-05' }, at('2026-12-06T13:05:00Z'), never)).toEqual({ kind: 'send', day: '2026-12-06' });
  });
  it('not on a day they already sang (an alert only when there is something to do)', () => {
    expect(decide(sub(), at('2026-12-06T23:35:00Z'), (d) => d === '2026-12-06')).toEqual({ kind: 'skip', day: '2026-12-06' });
  });
  it('switched off, or no time picked: nothing', () => {
    expect(decide(sub({ enabled: false }), at('2026-12-06T23:35:00Z'), never)).toEqual({ kind: 'wait' });
    expect(decide(sub({ times: [] }), at('2026-12-06T23:35:00Z'), never)).toEqual({ kind: 'wait' });
    expect(decide(sub({ times: ['garbage'] }), at('2026-12-06T23:35:00Z'), never)).toEqual({ kind: 'wait' });
  });
});

describe('what it says, and what is kept', () => {
  it('never a missed day, the streak, guilt or money', () => {
    expect(REMINDER.body.split(/\s+/).length).toBeLessThanOrEqual(8);
    expect(`${REMINDER.title} ${REMINDER.body}`).not.toMatch(/miss|streak|lost|broke|again|sorry|behind|haven't|didn't|\$|pay/i);
  });
  it('the phone asks for permission only from a tap, and the service worker shows only what the server sent', () => {
    const data = readFileSync(join(__dirname, '../data/reminders.ts'), 'utf8');
    /* requestPermission appears once, inside turnOn, which only the turn-on button calls */
    expect(data.match(/requestPermission/g)?.length).toBe(1);
    const ui = readFileSync(join(__dirname, '../ui/Reminders.tsx'), 'utf8');
    expect(ui.match(/turnOn\(/g)?.length).toBe(1);
    expect(ui).toMatch(/onClick=\{\(\) => \{\n\s+setBusy\(true\);\n\s+void turnOn\(/);
    const sw = readFileSync(join(__dirname, '../../public/sw.js'), 'utf8');
    expect(sw).not.toMatch(/addEventListener\('fetch'/);
  });
});
