import { cheapestSet, readDates, readStay, shortestStay, splitGroup } from './groupBooking';
import { roomName, translateFeature } from './widgetTexts';

const adults = (count: number, children = 0) => ({ adults: count, children });

test('uses the fewest apartments and fills them evenly', () => {
  expect(splitGroup(adults(10), [2, 4, 4, 5, 5, 5])).toEqual([adults(5), adults(5)]);
  expect(splitGroup(adults(6), [5, 5, 4])).toEqual([adults(3), adults(3)]);
  expect(splitGroup(adults(9), [5, 4])).toEqual([adults(5), adults(4)]);
  expect(splitGroup(adults(8), [5, 3])).toEqual([adults(5), adults(3)]);
});

test('puts an adult in every apartment', () => {
  expect(splitGroup(adults(2, 8), [5, 5])).toEqual([adults(1, 4), adults(1, 4)]);
  expect(splitGroup(adults(1, 6), [5, 5])).toBeNull();
});

test('returns null when the free apartments are too small for the group', () => {
  expect(splitGroup(adults(10), [5, 4])).toBeNull();
  expect(splitGroup(adults(10), [])).toBeNull();
});

test('reads the search bar dates in every language order', () => {
  const stay = { from: '2027-01-11', to: '2027-01-18' };
  for (const lang of ['pl', 'en', 'hu', 'lt', 'lv', 'de', 'cs', 'sk', 'uk', 'ar']) {
    const label = (day: number) => new Date(2027, 0, day).toLocaleDateString(lang, { weekday: 'long', year: 'numeric', month: 'numeric', day: 'numeric' });
    expect(readStay(`${label(11)} - ${label(18)}`, lang)).toEqual(stay);
    expect(readDates(`Check-in date: ${label(11)} `, lang)).toEqual([stay.from]);
  }
});

test('offers the cheapest set in which every apartment is needed', () => {
  const room = (id: number, capacity: number, price: number) => ({ id, capacity, price });
  const rooms = [room(8, 5, 3928), room(21, 4, 3684), room(22, 5, 4269), room(24, 4, 3317), room(25, 2, 2814)];
  const ids = (people: { adults: number; children: number }) => cheapestSet(people, rooms)?.map(({ id }) => id);
  expect(ids(adults(9))).toEqual([8, 24]);
  expect(ids(adults(10))).toEqual([8, 22]);
  expect(ids(adults(6))).toEqual([24, 25]);
  expect(ids(adults(1, 8))).toBeUndefined();
  expect(ids(adults(21))).toBeUndefined();
});

test('drops the internal number and rate from Sohis room names', () => {
  expect(roomName('Apartament Niebieski (8) - Nocleg')).toBe('Apartament Niebieski');
});

test('finds the shortest stay in which the group fits', () => {
  const minimums = [{ nights: 5, capacity: 5 }, { nights: 2, capacity: 4 }, { nights: 3, capacity: 4 }];
  expect(shortestStay(adults(2), minimums)).toBe(2);
  expect(shortestStay(adults(8), minimums)).toBe(3);
  expect(shortestStay(adults(12), minimums)).toBe(5);
  expect(shortestStay(adults(20), minimums)).toBe(0);
  expect(shortestStay(adults(2), [])).toBe(0);
});

test('translates the lines of a room card and keeps unknown ones', () => {
  const i18n = { t: (key: string, vars?: object) => key + (vars ? JSON.stringify(vars) : ''), tp: (key: string, count: number) => `${key}:${count}` } as unknown as Parameters<typeof translateFeature>[1];
  expect(translateFeature('Powierzchnia 45 m²', i18n)).toBe('45 m²');
  expect(translateFeature('Max osób: 5', i18n)).toBe('card.capacity{"count":"5"}');
  expect(translateFeature('Rozkładana sofa (salon, 2 osoby)', i18n)).toBe('rooms.beds.sofa (rooms.names.livingRoom, rooms.guests:2)');
  expect(translateFeature('Duże łóżko podwójne (studio)', i18n)).toBe('rooms.beds.largeDouble (rooms.names.studio)');
  expect(translateFeature('Parking', i18n)).toBe('details.amenities.parking');
  expect(translateFeature('Sauna (piwnica)', i18n)).toBe('Sauna (piwnica)');
});
