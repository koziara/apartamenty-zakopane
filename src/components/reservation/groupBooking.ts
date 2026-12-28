import apartments from '../../lists/apartmentList.json';
import type { useI18n } from '../../i18n';
import { drawSet } from './groupSetView';
import type { SetRow } from './groupSetView';
import { roomName } from './widgetTexts';

type I18n = ReturnType<typeof useI18n>;
export type People = { adults: number; children: number };
export type Stay = { from: string; to: string };
type Price = { price: number; original: number };
type Room = Price & { id: number; name: string; capacity: number };
type CartItem = Stay & Price & { idRoom: number; name: string; people: People };

export const PLACE_ID = '690';
const ROOMS_URL = 'https://booking.sohis.pl/v4/rooms.php';
const total = ({ adults, children }: People) => adults + children;
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
const same = (a: People, b: People) => a.adults === b.adults && a.children === b.children;
const sameStay = (a: Stay, b: Stay) => a.from === b.from && a.to === b.to;

// the fewest apartments that hold the group, filled as evenly as possible, with an adult in each; null when they can't
export const splitGroup = (people: People, capacities: number[]): People[] | null => {
  const sizes: number[] = [];
  for (const capacity of [...capacities].sort((a, b) => b - a)) {
    if (sum(sizes) >= total(people)) break;
    sizes.push(capacity);
  }
  if (sum(sizes) < total(people) || people.adults < sizes.length) return null;
  for (let spare = sum(sizes) - total(people); spare > 0; spare--) sizes[sizes.lastIndexOf(Math.max(...sizes))]--;
  const parts = sizes.map(() => ({ adults: 0, children: 0 }));
  for (let left = people.adults, i = 0; left > 0; i = (i + 1) % sizes.length) {
    if (parts[i].adults < sizes[i]) { parts[i].adults++; left--; }
  }
  return parts.map(({ adults }, i) => ({ adults, children: sizes[i] - adults }));
};

const apartmentFor = (roomId: number) => apartments.find(a => Number(a.sohisRoomId) === roomId);
const usualCapacities = apartments.filter(a => a.visible !== false).map(a => Number(a.capacity));
const byCapacity = <T extends { capacity: number }>(rooms: T[]) => [...rooms].sort((a, b) => b.capacity - a.capacity);

// every apartment in the set is needed and gets at least one adult
const fits = (people: People, rooms: { capacity: number }[]) => splitGroup(people, rooms.map(room => room.capacity))?.length === rooms.length;

// the cheapest set of free apartments that holds the group, largest apartment first to match splitGroup's order
export const cheapestSet = <T extends { capacity: number; price: number }>(people: People, rooms: T[]): T[] | null => {
  let best: T[] | null = null;
  const cost = (set: T[]) => sum(set.map(room => room.price));
  for (let mask = 1; mask < 2 ** rooms.length; mask++) {
    const set = rooms.filter((_, i) => mask & (1 << i));
    if ((!best || cost(set) < cost(best)) && fits(people, set)) best = set;
  }
  return best && byCapacity(best);
};

// the fewest nights for which the group fits in apartments that are closed only by their minimum stay; 0 when it never does
export const shortestStay = (people: People, minimums: { nights: number; capacity: number }[]) =>
  minimums.map(({ nights }) => nights).sort((a, b) => a - b)
    .find(nights => splitGroup(people, minimums.filter(room => room.nights <= nights).map(room => room.capacity))) ?? 0;

type Minimum = { id: number; nights: number; capacity: number };
// apartments free for the stay and these guests, without those already in the cart, and the minimum stay of those too short to book;
// capacity is never above the one the site advertises
const searchRooms = async (stay: Stay, lang: string, cart: CartItem[], people: People): Promise<{ rooms: Room[]; minimums: Minimum[] }> => {
  const response = await fetch(ROOMS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      id_place: PLACE_ID, lang, dateFrom: stay.from, dateTo: stay.to, manual: false, id_room: null, id_rate_plan: null, discountCode: null,
      personCounts: [{ id: 1, show: 1, value: people.adults, adult: 1 }, { id: 3, show: 1, value: people.children, adult: 0 }],
      reservations: cart.map(({ idRoom, from, to }) => ({ idRoom, begin: from, end: to })),
    }),
  });
  if (!response.ok) throw new Error(`rooms.php: ${response.status}`);
  type Rate = { price: { sum: number; orgSum: number; surcharges: number; sumAfterDisctount?: number } };
  const { rooms, reasons = [] } = await response.json() as {
    rooms: { id: number; name: string; basicBeds: number; extraBeds: number; rateplans: Rate[] }[];
    reasons?: { id_room: number; res?: number; val?: string }[];
  };
  // Sohis marks "the stay is too short" with res 6 and gives the required nights in val
  const minimums = reasons.filter(({ res, val }) => res === 6 && Number(val))
    .map(({ id_room, val }) => ({ id: id_room, nights: Number(val), capacity: Number(apartmentFor(id_room)?.capacity ?? 0) }));
  const free = rooms.filter(room => room.rateplans.length).map(({ id, name, basicBeds, extraBeds, rateplans }) => {
    const [cheapest] = rateplans.map(({ price }) => {
      const surcharges = Number(price.surcharges) || 0;
      const now = Number(price.sumAfterDisctount ?? price.sum) + surcharges;
      return { price: now, original: Math.max(now, Number(price.orgSum) + surcharges) };
    }).sort((a, b) => a.price - b.price);
    return { id, name: roomName(name), capacity: Math.min(basicBeds + extraBeds, Number(apartmentFor(id)?.capacity ?? Infinity)), ...cheapest };
  });
  return { rooms: free, minimums };
};

// the widget keeps its cart in localStorage, with the guests each apartment was added for
const CART_KEY = `SohisBooking.${PLACE_ID}.cartState`;
const readCart = (): CartItem[] => {
  try {
    const { cartItems = [] } = JSON.parse(localStorage.getItem(CART_KEY) ?? '{}');
    return cartItems.map((item: any) => ({
      idRoom: item.idRoom, name: roomName(item.roomName), from: item.begin, to: item.end,
      price: Number(item.price.sum), original: Math.max(Number(item.price.sum), Number(item.price.orgSum) || 0),
      people: { adults: Number(item.personCountTypes[0]?.value ?? 0), children: Number(item.personCountTypes[1]?.value ?? 0) },
    }));
  } catch { return []; }
};

const readStored = <T>(storage: Storage, key: string): T | null => {
  try { return JSON.parse(storage.getItem(key) ?? 'null'); } catch { return null; }
};
// the number of guests chosen in this tab, kept over a refresh and coming back to the page
const GUESTS_KEY = 'site.bookingGuests';
// the group and stay whose set is in the cart, and whether the guest had the widget's cart mode on before
const SET_KEY = 'site.bookingSet';
type PlacedSet = { people: People; stay: Stay; cartMode: boolean };
const readSet = () => readStored<PlacedSet>(localStorage, SET_KEY);
const readCartMode = () => !!readStored<{ cartActivated?: boolean }>(localStorage, CART_KEY)?.cartActivated;

// takes the group's set out of the widget's cart; the widget reads it again only when it restarts
const removeSet = ({ stay, cartMode }: PlacedSet) => {
  const cart = readStored<any>(localStorage, CART_KEY) ?? {};
  cart.cartItems = (cart.cartItems ?? []).filter((item: any) => item.begin !== stay.from || item.end !== stay.to);
  cart.cartActivated = cartMode;
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  localStorage.removeItem(SET_KEY);
};

// dates in Sohis's texts as yyyy-mm-dd; their day/month order depends on the language, so it is taken from the same formatter
export const readDates = (text: string, lang: string): string[] => {
  const numbers = text.match(/\d+/g) ?? [];
  if (numbers.length % 3) return [];
  const order = new Intl.DateTimeFormat(lang, { year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts()
    .map(part => part.type).filter(type => type !== 'literal');
  const iso = (values: string[]) => (['year', 'month', 'day'] as const).map(type => values[order.indexOf(type)].padStart(2, '0')).join('-');
  return Array.from({ length: numbers.length / 3 }, (_, i) => iso(numbers.slice(i * 3, i * 3 + 3)));
};
export const readStay = (text: string, lang: string): Stay | null => {
  const dates = readDates(text, lang);
  return dates.length === 2 ? { from: dates[0], to: dates[1] } : null;
};

const PICKER = '.filter-person-dropdown';
const RESULTS = '.text-center.mt-5';
// how long one step of adding an apartment may take before the set is checked again
const STEP_TIMEOUT_MS = 10000;
const pause = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

type Options = {
  lang: string;
  // a group carried over a restart of the widget
  initial: People | null;
  // the only apartment the widget lists, which a group can't use; null when it lists all
  roomId: number | null;
  // starts the widget again with the same stay and guests, with all apartments unless keepRoom is set
  restart: (people: People, stay: Stay, keepRoom: boolean) => void;
  // called with the dates now shown
  onStay: (stay: Stay) => void;
  formatMoney: (i18n: I18n, value: number) => string;
};

// a group too big for any free apartment gets a ready-made set of apartments with one price, booked with one button
export const createGroupBooking = (root: ShadowRoot, host: HTMLElement, i18n: () => I18n, { lang, initial, roomId, restart, onStay, formatMoney }: Options) => {
  // guests who don't fit in the one apartment being shown are not brought back, or it would be replaced by a set
  const remembered = readStored<People>(sessionStorage, GUESTS_KEY);
  const roomFor = roomId ? Number(apartmentFor(roomId)?.capacity ?? 0) : Infinity;
  let group = initial ?? (remembered && total(remembered) <= roomFor ? remembered : null);
  let fresh = true;
  let minimum: { stay: Stay; nights: number } | null = null;
  let status: 'none' | 'busy' | 'set' | 'adding' | 'done' | 'full' = 'none';
  let free: Room[] = [];
  let chosen: Room[] = [];
  let left: People = { adults: 0, children: 0 };
  // prices for the exact guests of each apartment, by "adults-children"
  let quotes = new Map<string, Room[]>();
  let open = -1;
  let failed = false;
  let maxGuests = 0;
  let checked = '';
  let pending: People | null = null;
  let submitting = false;
  let stopped = false;

  const toggle = () => root.querySelector<HTMLElement>(`${PICKER} > .dropdown-toggle`);
  const openCalendar = () => root.querySelector<HTMLElement>(`#sohis-booking-header .dropdown:not(${PICKER}) > .dropdown-toggle[aria-expanded="true"]`);
  const stayShown = () => readStay(root.querySelector(`#sohis-booking-header .dropdown:not(${PICKER}) > .dropdown-toggle span`)?.textContent ?? '', lang);
  const peopleShown = (): People | null => {
    const [adults, children = 0] = (toggle()?.querySelector('span')?.textContent?.match(/\d+/g) ?? []).map(Number);
    return adults ? { adults, children } : null;
  };
  const placedFor = (stay: Stay) => readCart().filter(item => item.from === stay.from && item.to === stay.to);
  const keyFor = (stay: Stay, people: People) => JSON.stringify([stay, people, readCart()]);
  const parts = () => splitGroup(left, chosen.map(room => room.capacity)) ?? [];

  // the theme hides what doesn't apply to a group: Sohis's "no rooms" box, the list, sorting and the cart
  const mark = (value: typeof status | 'cart') => {
    if (value === 'none') delete host.dataset.group; else if (host.dataset.group !== value) host.dataset.group = value;
  };
  const setStatus = (next: typeof status) => { status = next; mark(next); };

  // the guest form exists only while its menu is open, so the menu is opened and the next tick fills it in
  const search = (people: People) => {
    const shown = peopleShown();
    if (shown && same(shown, people)) return;
    pending = people;
    if (!root.querySelector(`${PICKER} form`)) toggle()?.click(); else submitPending();
  };
  const fill = ({ adults, children }: People) => root.querySelectorAll<HTMLInputElement>(`${PICKER} input[type="number"]`).forEach((input, i) => {
    input.value = String([adults, children][i] ?? 0);
    input.dispatchEvent(new Event('input'));
  });
  const submitPending = () => {
    const form = root.querySelector(`${PICKER} form`);
    if (!form || !pending) return;
    fill(pending);
    pending = null;
    submitting = true;
    form.querySelector<HTMLElement>('[type="submit"]')?.click();
    submitting = false;
  };

  // Sohis only says that nothing was found, so the page adds the minimum stay when that is the reason
  const explain = (stay: Stay) => {
    const { t, tp } = i18n();
    const alert = root.querySelector<HTMLElement>('.alert-danger');
    const nights = minimum && sameStay(minimum.stay, stay) ? minimum.nights : 0;
    const old = alert?.querySelector('.site-min-stay');
    if (!alert || !nights) { old?.remove(); return; }
    const title = t('reservation.minStay', { nights: tp('reservation.nights', nights) });
    if (old?.firstChild?.textContent === title) return;
    old?.remove();
    const note = document.createElement('div');
    note.className = 'site-min-stay';
    const heading = document.createElement('h5');
    heading.className = 'alert-heading';
    heading.textContent = title;
    const text = document.createElement('p');
    text.textContent = t('reservation.minStayText');
    note.append(heading, text);
    alert.append(note);
  };

  const leave = () => {
    group = null;
    pending = null;
    failed = false;
    setStatus('none');
  };

  const loadQuotes = async (stay: Stay) => {
    const store = quotes;
    const missing = parts().filter((part, i, all) => !store.has(`${part.adults}-${part.children}`) && all.findIndex(other => same(other, part)) === i);
    await Promise.all(missing.map(async part => {
      store.set(`${part.adults}-${part.children}`, (await searchRooms(stay, lang, readCart(), part)).rooms);
    }));
  };
  const priced = (room: Room, part?: People): Price => (part && quotes.get(`${part.adults}-${part.children}`)?.find(({ id }) => id === room.id)) || room;

  const check = async (people: People, stay: Stay, key: string) => {
    const placed = placedFor(stay);
    left = {
      adults: Math.max(0, people.adults - sum(placed.map(item => item.people.adults))),
      children: Math.max(0, people.children - sum(placed.map(item => item.people.children))),
    };
    open = -1;
    if (!total(left)) {
      // the cart already holds exactly this group
      if (group || sum(placed.map(item => total(item.people))) === total(people)) { group = people; setStatus('done'); render(stay); }
      return;
    }
    setStatus('busy');
    render(stay);
    try {
      const { rooms, minimums } = await searchRooms(stay, lang, readCart(), { adults: 1, children: 0 });
      // the guest changed something while this was loading
      if (key !== checked || stopped) return;
      free = rooms;
      quotes = new Map();
      const nights = roomId ? minimums.find(({ id }) => id === roomId)?.nights ?? 0 : free.length ? 0 : shortestStay(left, minimums);
      minimum = nights ? { stay, nights } : null;
      // nothing free at all: a search for a part of the group still lets Sohis suggest other dates
      const capacities = free.length ? free.map(room => room.capacity) : usualCapacities;
      if (!placed.length && Math.max(...capacities) >= total(people)) {
        leave();
        search(people);
        render(stay);
        return;
      }
      const set = cheapestSet(left, free);
      const split = set ? null : splitGroup(left, capacities);
      if (roomId && (set || split)) { restart(people, stay, false); return; }
      if (set) {
        group = people;
        chosen = set;
        await loadQuotes(stay);
        if (key !== checked || stopped) return;
        setStatus('set');
      } else if (!free.length && split) {
        group = people;
        setStatus('none');
        search(split[0]);
      } else {
        maxGuests = sum(capacities) + sum(placed.map(item => total(item.people)));
        setStatus(maxGuests < total(people) ? 'full' : 'none');
      }
    } catch (error) {
      console.warn('Booking widget: free apartments not checked', error);
      if (key === checked) leave();
    }
    render(stay);
  };

  const swap = (index: number, id: number, stay: Stay) => {
    const next = free.find(room => room.id === id);
    if (!next || status !== 'set') return;
    chosen = byCapacity(chosen.map((room, i) => (i === index ? next : room)));
    open = -1;
    failed = false;
    render(stay);
    loadQuotes(stay).then(() => render(stay), error => console.warn('Booking widget: prices not refreshed', error));
  };

  const until = async (ready: () => unknown) => {
    for (const end = Date.now() + STEP_TIMEOUT_MS; !ready(); await pause(50)) {
      if (stopped || Date.now() > end) throw new Error('the widget did not respond');
    }
  };
  // the widget redraws its list a moment after each search or added apartment
  const settled = async () => {
    await pause(150);
    await until(() => !root.querySelector(`${RESULTS} .spinner-border`));
  };
  const searched = (people: People) => {
    const shown = peopleShown();
    return !pending && !!shown && same(shown, people);
  };
  const reserveButton = (room: Room) => Array.from(root.querySelectorAll('.card-room'))
    .find(card => roomName(card.querySelector('span.card-title')?.textContent ?? card.querySelector('.card-title')?.textContent ?? '') === room.name)
    ?.querySelector<HTMLElement>('.card-reserve-btn');

  // adds each apartment through the widget's own search and button, so Sohis checks and prices every one of them
  const book = async (people: People, stay: Stay) => {
    const plan = parts().map((part, i) => ({ part, room: chosen[i] }));
    if (!readSet()) localStorage.setItem(SET_KEY, JSON.stringify({ people, stay, cartMode: readCartMode() }));
    open = -1;
    failed = false;
    setStatus('adding');
    render(stay);
    try {
      for (const { part, room } of plan) {
        search(part);
        await until(() => searched(part));
        await settled();
        await until(() => reserveButton(room));
        // in cart mode the button adds to the cart instead of replacing it
        const cartMode = root.querySelector<HTMLInputElement>('#cart-activate-switch');
        if (cartMode && !cartMode.checked) cartMode.click();
        await until(() => root.querySelector<HTMLInputElement>('#cart-activate-switch')?.checked);
        const before = readCart().length;
        reserveButton(room)?.click();
        await until(() => readCart().length > before);
        await settled();
      }
      await until(() => root.querySelector('.bg-cart-bar .btn-action'));
      checked = keyFor(stay, people);
      setStatus('done');
      render(stay);
      openCart();
    } catch (error) {
      if (stopped) return;
      console.warn('Booking widget: set not added', error);
      pending = null;
      failed = true;
      checked = '';
      setStatus('busy');
      tick();
    }
  };
  const openCart = () => root.querySelector<HTMLElement>('.bg-cart-bar .btn-action')?.click();

  const render = (stay: Stay) => {
    const { t, tp, intl, path, apartment } = i18n();
    const results = root.querySelector(RESULTS);
    let box = root.querySelector<HTMLElement>('.site-set');
    if (!results || status === 'none') { box?.remove(); return; }
    if (!box) {
      box = document.createElement('section');
      box.className = 'site-set';
    }
    if (box.nextElementSibling !== results) results.before(box);
    const money = (value: number) => formatMoney(i18n(), value);
    const handlers = {
      onToggle: (row: number) => { open = open === row ? -1 : row; render(stay); },
      onSwap: (row: number, id: number) => swap(row, id, stay),
      onAction: () => {
        // dates picked but not confirmed yet: closing the calendar updates the set to them first
        const calendar = openCalendar();
        if (calendar) calendar.click();
        else if (status === 'done') openCart(); else if (status === 'set' && group) book(group, stay);
      },
      onReset: () => { if (group) { removeSet(readSet() ?? { people: group, stay, cartMode: false }); restart(group, stay, false); } },
    };
    const labels = { changeLabel: t('reservation.groupChange'), detailsLabel: t('reservation.groupDetails'), open };
    if (status === 'busy') { drawSet(box, { ...labels, title: t('reservation.groupSearching'), text: '', rows: [], busy: true }, handlers); return; }
    if (status === 'full') { drawSet(box, { ...labels, title: t('reservation.groupFull', { count: maxGuests }), text: t('reservation.groupFullText'), rows: [] }, handlers); return; }
    if (!group) return;

    // the site's own name, size and photo for a Sohis room
    const describe = (id: number, name: string) => {
      const own = apartmentFor(id);
      const text = own && apartment(own.apartmentId);
      return { id, title: text?.title ?? name, size: text?.size ?? '', photo: own?.photo, href: own && own.visible !== false ? path(`/Apartament/${own.apartmentId}`) : undefined };
    };
    const facts = (...values: string[]) => values.filter(Boolean).join(' · ');
    // while the set is being added its apartments stay in their own rows, not twice
    const placed = placedFor(stay).filter(item => status !== 'adding' || !chosen.some(room => room.id === item.idRoom));
    const split = status === 'done' ? [] : parts();
    const fixed = status !== 'set';
    const rows: SetRow[] = [
      ...placed.map(item => {
        const { size, ...room } = describe(item.idRoom, item.name);
        return { ...room, meta: facts(tp('reservation.guests', total(item.people)), size), price: money(item.price), tag: status === 'set' ? t('reservation.groupInCart') : undefined, options: [] };
      }),
      ...split.map((part, i) => {
        const { size, ...room } = describe(chosen[i].id, chosen[i].name);
        const options = fixed ? [] : free.filter(other => !chosen.includes(other) && fits(left, chosen.map((current, n) => (n === i ? other : current))))
          .sort((a, b) => a.price - b.price).map(other => {
            const { size: otherSize, title } = describe(other.id, other.name);
            const difference = other.price - chosen[i].price;
            return { id: other.id, title, meta: facts(t('card.capacity', { count: other.capacity }), otherSize), difference: difference ? `${difference < 0 ? '−' : '+'}${money(Math.abs(difference))}` : t('reservation.groupSamePrice') };
          });
        return { ...room, meta: facts(tp('reservation.guests', total(part)), size), price: money(priced(chosen[i], part).price), options };
      }),
    ];
    // a row's index counts apartments already in the cart, the chosen ones start after them
    const offset = placed.length;
    const prices = [...placed, ...split.map((part, i) => priced(chosen[i], part))];
    const now = sum(prices.map(item => item.price));
    const original = sum(prices.map(item => item.original));
    const day = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString(intl, { day: 'numeric', month: 'short' });
    const nights = tp('reservation.nights', Math.round((Date.parse(stay.to) - Date.parse(stay.from)) / 86400000));
    const cheapest = cheapestSet(left, free);
    const note = failed ? t('reservation.groupRetry') : status === 'done' ? t('reservation.groupDone') : placed.length || status !== 'set' ? ''
      : rows.every(row => !row.options.length) ? t('reservation.groupOnly')
        : cheapest && sum(cheapest.map(room => room.price)) === sum(chosen.map(room => room.price)) ? t('reservation.groupCheapest') : '';
    drawSet(box, {
      ...labels,
      open: open < 0 ? -1 : open + offset,
      title: `${t('reservation.forGuests', { count: total(group) })}: ${tp('reservation.apartments', rows.length)}`,
      text: failed ? note : facts(`${day(stay.from)} – ${day(stay.to)}`, nights, note),
      rows,
      summary: {
        label: t('reservation.stayFor', { nights }),
        total: money(now),
        old: original > now ? money(original) : '',
        discount: original > now ? `−${Math.round((1 - now / original) * 100)}%` : '',
        note: facts(t('reservation.groupPerPerson', { price: money(Math.round(now / total(group))) }), t('reservation.payLaterTitle').replace(/[.。]$/, '')),
      },
      action: t(status === 'done' ? 'reservation.groupContinue' : status === 'adding' ? 'reservation.groupAdding' : 'reservation.groupBook'),
      busy: status === 'adding',
      reset: status === 'done' || (status === 'set' && placed.length) ? t('reservation.groupReset') : undefined,
    }, {
      ...handlers,
      onToggle: row => handlers.onToggle(row - offset),
      onSwap: (row, id) => handlers.onSwap(row - offset, id),
    });
  };

  // a set put in the cart for other dates or another group is taken out, so the guest can't book both by accident
  const replaceSet = (people: People, stay: Stay) => {
    const set = readSet();
    if (!set || (sameStay(set.stay, stay) && same(set.people, people))) return false;
    const inCart = placedFor(set.stay).length > 0;
    removeSet(set);
    if (inCart) restart(people, stay, !!roomId);
    return inCart;
  };

  // a new number chosen by the guest replaces the group; the page's own searches don't
  const onSubmit = (event: Event) => {
    if (submitting || !(event.target as Element).closest(PICKER)) return;
    const [adults = 0, children = 0] = Array.from(root.querySelectorAll<HTMLInputElement>(`${PICKER} input[type="number"]`), input => Number(input.value));
    const people = { adults, children };
    sessionStorage.setItem(GUESTS_KEY, JSON.stringify(people));
    leave();
    checked = '';
    const stay = stayShown();
    if (stay && !replaceSet(people, stay)) setTimeout(tick);
  };
  root.addEventListener('submit', onSubmit, true);
  // opened by the guest, the picker shows the whole group, not the part being searched
  const onClick = (event: Event) => {
    if (!(event.target as Element).closest(`${PICKER} > .dropdown-toggle`)) return;
    setTimeout(() => { if (group && !pending && status !== 'adding') fill(group); });
  };
  root.addEventListener('click', onClick);

  const tick = () => {
    if (stopped) return;
    if (pending) submitPending();
    const label = toggle()?.querySelector<HTMLElement>('span');
    const stay = stayShown();
    const shown = peopleShown();
    // steps 2 and 3 have no search bar; the widget reuses the container there, so the set has to be taken out
    if (!label || !stay || !shown) {
      root.querySelector('.site-set')?.remove();
      mark(status === 'done' ? 'cart' : 'none');
      return;
    }
    // the dates shown change with every click in the open calendar, so they count only once it is closed
    if (openCalendar()) return;
    onStay(stay);
    if (status !== 'adding' && !pending) {
      const set = readSet();
      // the widget's own count is only a part of the group, so after the start only the dates are compared
      if (set && replaceSet(fresh ? group ?? shown : set.people, stay)) return;
      if (fresh) {
        fresh = false;
        // a group that fits in one apartment gets the normal list
        if (group && !readSet() && total(group) <= Math.max(...usualCapacities)) {
          const people = group;
          group = null;
          search(people);
          return;
        }
      }
    }
    mark(status);
    explain(stay);
    // the bar keeps showing the whole group while the widget searches for one part of it
    const text = group ? i18n().tp('reservation.guests', total(group)) : '';
    if ((label.dataset.group ?? '') !== text) { if (text) label.dataset.group = text; else delete label.dataset.group; }
    if (status === 'adding') return;

    const people = group ?? shown;
    const key = keyFor(stay, people);
    const nothingFound = !!root.querySelector('.alert-danger') && !root.querySelector('.card-room');
    if (key !== checked && (group || nothingFound)) {
      // the note about a failed booking belongs only to the check right after it
      if (checked) failed = false;
      checked = key;
      check(people, stay, key);
      return;
    }
    if (!group && key !== checked && status !== 'none') setStatus('none');
    render(stay);
  };

  return {
    tick,
    stop: () => {
      stopped = true;
      root.removeEventListener('submit', onSubmit, true);
      root.removeEventListener('click', onClick);
      delete host.dataset.group;
    },
  };
};
