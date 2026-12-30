import { expect, it } from 'vitest';
import { PricingImpl } from '../src/pricing.js';

const rate = { input: 3, output: 7 };
const free = { input: 0, output: 0 };
const pricing = new PricingImpl({
  version: 'test',
  models: { anthropic: { 'sample-4': rate, 'sample-4-20250102': free }, openai: {}, gemini: {} },
});
const usage = { inputTokens: 200_000, outputTokens: 100_000 };

it('preserves exact prices including zero and allows dated snapshots', () => {
  expect(pricing.priceFor('anthropic', 'sample-4-20250102')).toBe(free);
  expect(pricing.cost('anthropic', 'sample-4-20250102', usage).unpriced).toBeFalsy();
  for (const model of ['sample-4', 'sample-4-20250101', 'sample-4-2025-01-01']) {
    expect(pricing.cost('anthropic', model, usage).totalUSD).toBeCloseTo(1.3);
  }
});

it('does not inherit a price across generations or providers', () => {
  for (const model of [undefined, 'absent', 'sample-40', 'sample-4-5-20250101', 'sample-4-mini']) {
    expect(pricing.priceFor('anthropic', model)).toBeUndefined();
    expect(pricing.cost('anthropic', model, usage).unpriced).toBe(true);
  }
  expect(pricing.cost('openai', 'sample-4', usage).unpriced).toBe(true);
});
