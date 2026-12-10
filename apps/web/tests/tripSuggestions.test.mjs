import test from 'node:test';
import assert from 'node:assert/strict';
import { accessSync } from 'node:fs';
import { destinations } from '../src/data/destinations.ts';
import { places } from '../src/data/places.ts';
import { hotels } from '../src/data/hotels.ts';
import { resolveDestination, tripSuggestions, addPlaceToDay, activityImage, mapsUrl } from '../src/utils/tripSuggestions.ts';
import { buildLocalItinerary } from '../src/utils/localItinerary.ts';
import { withTripCosts } from '../src/utils/tripBudget.ts';

test('destination aliases resolve without confusing unknown destinations with Da Lat', () => {
  assert.equal(resolveDestination('da nang').id, 'danang');
  assert.equal(resolveDestination('Sa Pa').id, 'sapa');
  assert.equal(resolveDestination('TP.HCM').id, 'hcmc');
  assert.equal(resolveDestination('Côn Đảo'), undefined);
  assert.equal(resolveDestination('Côn Đảo', 'dalat'), undefined);
  assert.equal(resolveDestination('Đà Nẵng', 'dalat').id, 'danang');
  const unknown = tripSuggestions({ destination: 'Côn Đảo', budget: 5000000, days: 3 });
  assert.equal(unknown.hotels.length + unknown.food.length + unknown.experiences.length, 0);
});

test('every supported destination has its own cover and local food, stays and experiences', () => {
  assert.equal(new Set(destinations.map(destination => destination.image)).size, destinations.length);
  assert.equal(new Set(hotels.map(hotel => hotel.image)).size, hotels.length);
  for (const destination of destinations) {
    const suggestions = tripSuggestions({ destination: destination.name, days: 3, budget: 5000000, travelers: 2 });
    for (const group of [suggestions.hotels, suggestions.food, suggestions.experiences]) {
      assert.ok(group.length > 0, destination.name);
      assert.ok(group.every(item => item.destinationId === destination.id));
    }
  }
  for (const item of [...destinations, ...places, ...hotels]) {
    assert.ok(item.image.startsWith('/images/'), item.id);
    accessSync(new URL(`../public${item.image}`, import.meta.url));
  }
});

test('fallback itineraries stay in the selected city and recalculate costs when adding a suggestion', () => {
  for (const destination of destinations) {
    const trip = buildLocalItinerary(destination.name, 3, 5000000, ['food'], 2, '2026-11-20');
    assert.equal(trip.itinerary.length, 3);
    for (const day of trip.itinerary) {
      assert.equal(day.activities.length, 4);
      assert.equal(new Set(day.activities.map(activity => activity.name)).size, 4);
      assert.ok(day.activities.every(activity => activity.placeId
        ? places.find(place => place.id === activity.placeId)?.destinationId === destination.id
        : activity.location === destination.name && activity.priceUnknown && activity.notes));
    }
    assert.equal(trip.estimated_cost, trip.itinerary.flatMap(day => day.activities).reduce((sum, activity) => sum + activity.cost, 0));
  }
  const trip = buildLocalItinerary('Đà Nẵng', 1, 1000000, [], 1, '2026-11-20');
  const empty = { ...trip, itinerary: [{ day: 1, activities: [] }] };
  const place = places.find(item => item.destinationId === 'danang' && item.price > 0);
  const added = withTripCosts(addPlaceToDay(empty, place, 1));
  assert.equal(added.estimated_cost, place.price);
  assert.equal(empty.itinerary[0].activities.length, 0);
  assert.equal(addPlaceToDay(added, place, 1).itinerary[0].activities.length, 1);
});

test('unknown destinations retain their name and have no unrelated business or destination', () => {
  const trip = buildLocalItinerary('Côn Đảo', 2, 1000000, [], 1, '2026-11-20');
  assert.equal(trip.destinationId, undefined);
  assert.ok(trip.itinerary.flatMap(day => day.activities).every(activity => activity.location === 'Côn Đảo' && !activity.placeId));
});

test('adding from discovery targets the selected day and rejects duplicate spots on that day', () => {
  const trip = buildLocalItinerary('Đà Lạt', 2, 1000000, [], 1, '2026-12-31');
  const place = places.find(place => place.destinationId === 'dalat');
  const empty = { ...trip, itinerary: trip.itinerary.map(day => ({ ...day, activities: [] })) };
  const added = addPlaceToDay(empty, place, 2);
  assert.equal(added.itinerary[0], empty.itinerary[0]);
  assert.equal(added.itinerary[1].date, '2027-01-01');
  assert.equal(added.itinerary[1].activities[0].placeId, place.id);
  assert.equal(addPlaceToDay(added, place, 2), added);
  assert.equal(addPlaceToDay(added, place, 3), added);
});

test('activity illustrations distinguish sightseeing from meals, and maps queries are encoded', () => {
  assert.equal(activityImage({ name: 'Tham quan trung tâm' }, 'Đà Nẵng'), '/images/danang.jpg');
  assert.equal(activityImage({ name: 'Ăn trưa đặc sản' }, 'Đà Nẵng'), '/images/food.jpg');
  assert.equal(activityImage({ name: 'Thưởng thức cà phê' }, 'Đà Nẵng'), '/images/cafe.jpg');
  assert.equal(new URL(mapsUrl('Mì Quảng & cà phê')).searchParams.get('query'), 'Mì Quảng & cà phê');
});
