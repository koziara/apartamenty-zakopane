import { DEFAULT_LANG, languages } from '../../i18n/languages';
import type { useI18n } from '../../i18n';

type I18n = ReturnType<typeof useI18n>;
type Key = Parameters<I18n['t']>[0];

// Sohis's room name without its internal number and rate name: "Apartament Niebieski (8) - Nocleg" -> "Apartament Niebieski"
export const roomName = (title: string) => title.replace(/\s*\(\d+\).*$/s, '').trim();

// changes an element's own texts in place, so Sohis can still update them later
const rewrite = (el: Element | null | undefined, change: (text: string) => string) => el?.childNodes.forEach(node => {
  const text = node.nodeType === Node.TEXT_NODE ? node.nodeValue ?? '' : '';
  const next = text.trim() ? text.replace(text.trim(), () => change(text.trim())) : text;
  if (next !== text) node.nodeValue = next;
});

const BEDS: Record<string, Key> = {
  'Łóżko podwójne typu King Size': 'rooms.beds.largeDouble',
  'Duże łóżko podwójne': 'rooms.beds.largeDouble',
  'Łóżko podwójne': 'rooms.beds.double',
  'Łóżko pojedyncze': 'rooms.beds.single',
  'Rozkładana kanapa': 'rooms.beds.couch',
  'Rozkładana sofa': 'rooms.beds.sofa',
};
const ROOMS: Record<string, Key> = { salon: 'rooms.names.livingRoom', sypialnia: 'rooms.names.bedroom', studio: 'rooms.names.studio' };

// one line of a room card ("Rozkładana sofa (salon, 2 osoby)") in the page's language; an unknown one stays as it is
export const translateFeature = (text: string, { t, tp }: Pick<I18n, 't' | 'tp'>) => {
  const [, area] = text.match(/^Powierzchnia\s+(\d+)\s*m[2²]$/) ?? [];
  if (area) return `${area} m²`;
  const [, count] = text.match(/^Max osób:\s*(\d+)$/) ?? [];
  if (count) return t('card.capacity', { count });
  if (text === 'Balkon') return t('details.amenities.balcony');
  if (/^Parking( \(bezpłatny.*\))?$/.test(text)) return t('details.amenities.parking');
  const [, bed, room, people] = text.match(/^(.+) \((salon|sypialnia|studio)(?:, (\d+) os\S+)?\)$/) ?? [];
  if (!BEDS[bed]) return text;
  return `${t(BEDS[bed])} (${[t(ROOMS[room]), people && tp('rooms.guests', Number(people))].filter(Boolean).join(', ')})`;
};

// other texts Sohis has only in Polish
const FIXED: Record<string, Key> = {
  'Nocleg': 'reservation.offerName',
  'Oferta obejmuje nocleg bez wyżywienia.': 'reservation.offerText',
  'Potwierdź, że nie jesteś robotem': 'reservation.captchaTitle',
  'Przepisz kod z obrazka.': 'reservation.captchaText',
  'Potwierdź': 'reservation.captchaConfirm',
};
const FIXED_IN = '.card-title, .modal-title, #room-info-tab-tabpane-rateplanInfo > div, .modal form > p, .modal form [type="submit"]';

let openedRoom = '';
// the popup doesn't say reliably which apartment it shows, so it is taken from the card it was opened from
export const rememberOpenedRoom = (event: Event) => {
  const card = (event.target as Element).closest('.card-info-btn')?.closest('.card-room');
  if (card) openedRoom = roomName(card.querySelector('span.card-title')?.textContent ?? '');
};

// puts the page's language in place of texts Sohis shows in Polish in every language
export const translateWidget = (root: ShadowRoot, i18n: I18n) => {
  const { t, lang, apartment } = i18n;
  const people = (text: string) => text.replace('Dorosły', t('reservation.adults')).replace('Dziecko', t('reservation.children'));
  root.querySelectorAll('.filter-person-dropdown > .dropdown-toggle span, .filter-person-dropdown .form-label, .card-cart p:has(> ion-icon[name="people"])').forEach(el => rewrite(el, people));
  if (lang === DEFAULT_LANG) return;

  root.querySelectorAll('.card-description > div').forEach(el => rewrite(el, text => translateFeature(text, i18n)));
  root.querySelectorAll(FIXED_IN).forEach(el => rewrite(el, text => (FIXED[text] ? t(FIXED[text]) : text)));
  const code = root.querySelectorAll<HTMLElement>('.modal [aria-label="Przepisz kod z obrazka."]');
  code.forEach(el => el.setAttribute('aria-label', t('reservation.captchaText')));
  root.querySelectorAll<HTMLElement>('.modal [title="Nowy kod"]').forEach(el => { el.title = t('reservation.captchaNew'); el.setAttribute('aria-label', el.title); });

  // "I accept the [Privacy Policy] and the [Terms]": the texts around Sohis's two links and inside them
  const parts = t('reservation.consent').split(/[[\]]/);
  root.querySelectorAll('label[for^="consent-"]').forEach(label => {
    const [privacy, terms, ...others] = Array.from(label.querySelectorAll('a'));
    if (!/polityk/i.test(privacy?.href ?? '') || !/regulamin/i.test(terms?.href ?? '') || others.length || label.textContent === parts.join('')) return;
    privacy.textContent = parts[1];
    terms.textContent = parts[3];
    label.replaceChildren(parts[0], privacy, parts[2], terms, parts[4]);
  });

  // the room popup shows the site's own description of the apartment
  const popup = root.querySelector('#apartments_info')?.parentElement;
  const id = Object.entries(languages[DEFAULT_LANG].messages.apartments).find(([, { title }]) => title === openedRoom)?.[0];
  if (popup && id) {
    const heading = document.createElement('h5');
    heading.textContent = openedRoom;
    popup.replaceChildren(heading, ...apartment(Number(id)).description.split('\n\n').map(text => {
      const paragraph = document.createElement('p');
      paragraph.textContent = text;
      return paragraph;
    }));
  }
};
