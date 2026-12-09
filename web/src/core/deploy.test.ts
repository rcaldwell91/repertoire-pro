import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/* Big build 11, Part 1: the separator is deployed from GitHub, with the Modal key only in GitHub's secrets. */
describe('the separator deploy step', () => {
  const yml = readFileSync(new URL('../../../.github/workflows/deploy-separator.yml', import.meta.url), 'utf8');
  it('runs when the separator code reaches main, and by hand', () => {
    expect(yml).toMatch(/paths: \['services\/separator\/\*\*'\]/);
    expect(yml).toMatch(/workflow_dispatch/);
  });
  it('reads the Modal token only from the repository secrets, never from a file, and never prints it', () => {
    expect(yml).toContain('secrets.MODAL_TOKEN_ID');
    expect(yml).toContain('secrets.MODAL_TOKEN_SECRET');
    expect(yml).not.toMatch(/ak-[A-Za-z0-9]{10,}|as-[A-Za-z0-9]{10,}/);
    expect(yml).not.toMatch(/echo\s+"?\$\{?MODAL_TOKEN/);
  });
});
