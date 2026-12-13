import { describe, it, expect } from 'vitest';
import { evaluate } from './evaluate';

const TODAY = '2026-12-13';
const run = (programId, journalId, licence) =>
  evaluate({ programId, journalId, licence }, TODAY)[0].status;

describe('evaluate', () => {
  it('vyhovuje', () => {
    expect(run('OPJAK', 'j-gold', 'CC BY')).toBe('vyhovuje');
    expect(run('OPJAK', 'j-hybrid', 'CC BY')).toBe('vyhovuje');
  });
  it('nevyhovuje', () => {
    expect(run('OPJAK', 'j-green', 'CC BY')).toBe('nevyhovuje');
    expect(run('OPJAK', 'j-closed', 'CC BY')).toBe('nevyhovuje');
    expect(run('TACR-BETA3', 'j-closed')).toBe('nevyhovuje');
  });
  it('nelze ověřit', () => {
    expect(run('OPJAK', 'j-unknown', 'CC BY')).toBe('nelze ověřit');
  });
  it('podmíněně vyhovuje', () => {
    expect(run('OPJAK', 'j-gold', 'CC BY-NC-ND')).toBe('podmíněně vyhovuje');
    expect(run('GACR', 'j-closed')).toBe('podmíněně vyhovuje');
  });
  it('přeskočí pravidlo pro monografie', () => {
    const r = evaluate({ programId: 'HORIZON-EUROPE', journalId: 'j-gold', licence: 'CC BY' }, TODAY)[0];
    expect(r.details.find(d => d.ruleId === 'HORIZON-EUROPE-03').result).toBe('skipped');
  });
  it('bez programu projde všechny programy', () => {
    expect(evaluate({ journalId: 'j-gold' }, TODAY).length).toBeGreaterThan(1);
  });
  it('nepoužije pravidlo mimo platnost', () => {
    const r = evaluate({ programId: 'OPJAK', journalId: 'j-gold' }, '2026-01-01')[0];
    expect(r.status).toBe('nelze ověřit');
  });
});