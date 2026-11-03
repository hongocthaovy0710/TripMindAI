import type { Trip } from '../types/index.ts';

export function budgetSummary(budget: number, cost: number) {
  const percent = budget > 0 ? Math.round(cost / budget * 100) : 0;
  return {
    percent,
    barPercent: Math.max(0, Math.min(100, percent)),
    overBudget: cost > budget,
    remaining: Math.max(0, budget - cost),
    excess: Math.max(0, cost - budget),
  };
}

export function withTripCosts(trip: Trip): Trip {
  const estimated_cost = trip.itinerary.reduce((total, day) =>
    total + day.activities.reduce((sum, activity) => sum + activity.cost, 0), 0);
  return { ...trip, estimated_cost, within_budget: estimated_cost <= trip.budget };
}
