import test from 'node:test';
import assert from 'node:assert/strict';
import { budgetSummary, withTripCosts } from '../src/utils/tripBudget.ts';

test('over budget remains visible beyond 100% and for small overruns rounded to 100%', () => {
  assert.equal(budgetSummary(100, 125).percent, 125);
  assert.equal(budgetSummary(100, 125).barPercent, 100);
  assert.equal(budgetSummary(100, 125).excess, 25);
  assert.equal(budgetSummary(100, 100.01).overBudget, true);
  assert.equal(budgetSummary(100, 100).overBudget, false);
  assert.equal(budgetSummary(100, 0).remaining, 100);
});
test('editing activities recomputes stale totals and budget state, including an empty itinerary', () => {
  const trip = { budget: 100, estimated_cost: 999, within_budget: true, itinerary: [
    { day: 1, activities: [{ cost: 75 }, { cost: 0 }] },
    { day: 2, activities: [{ cost: 50 }] },
  ] };
  assert.equal(withTripCosts(trip).estimated_cost, 125);
  assert.equal(withTripCosts(trip).within_budget, false);
  assert.equal(withTripCosts({ ...trip, budget: 150 }).within_budget, true);
  assert.equal(withTripCosts({ ...trip, itinerary: [] }).estimated_cost, 0);
  assert.equal(trip.estimated_cost, 999);
});
