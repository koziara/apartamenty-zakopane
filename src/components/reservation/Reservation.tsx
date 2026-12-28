import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiArrowLeft, FiCheck, FiMail, FiPhone, FiRefreshCw } from 'react-icons/fi';
import { FaStar, FaWhatsapp } from 'react-icons/fa';
import reviewsData from '../../lists/reviews.json';import { ScrollToTop } from '../../elements';
import PageMeta from '../../seo/PageMeta';
import { useI18n, LangLink } from '../../i18n';
import Footer from '../footer/Footer';
import Documentations from '../documentations/Documentations';
import { toIso } from '../header/Header';
import { loadBookingWidget } from './bookingWidget';
import { createGroupBooking, PLACE_ID, readDates, readStay } from './groupBooking';
import type { People, Stay } from './groupBooking';
import { rememberOpenedRoom, roomName, translateWidget } from './widgetTexts';
import { widgetTheme, WIDGET_THEME_ID } from './widgetTheme';
import './reservation.css';

// next Friday to Sunday, always at least a day ahead so a same-day stay isn't suggested
const nextWeekend = () => {
  const from = new Date();
  from.setDate(from.getDate() + ((5 - from.getDay() + 7) % 7 || 7));
  const to = new Date(from);
  to.setDate(from.getDate() + 2);
  return [from, to];
};

type I18n = ReturnType<typeof useI18n>;
const numberIn = (text?: string | null) => Number((text ?? '').replace(/[^\d]/g, ''));

// 'always' also groups 4-digit prices (1 081 zł) in Polish; this TypeScript version only types booleans here
const ALWAYS_GROUP = { useGrouping: 'always' } as unknown as Intl.NumberFormatOptions;

// sets a CSS variable the widget theme shows with a pseudo-element; null removes it
const setVar = (el: HTMLElement | null | undefined, name: string, value: string | null) => {
  if (!el) return;
  const css = value === null ? '' : JSON.stringify(value);
  if (el.style.getPropertyValue(name) === css) return;
  if (value === null) el.style.removeProperty(name); else el.style.setProperty(name, css);
};

// "540,50 zł" / "1 081 zł", the price format used across the booking
const formatMoney = ({ t, intl }: I18n, value: number) => t('common.price', {
  price: value.toLocaleString(intl, { ...ALWAYS_GROUP, minimumFractionDigits: Number.isInteger(value) ? 0 : 2, maximumFractionDigits: 2 }),
});

// stops "e-mailem" breaking at its hyphen and "+48 607 601 471" breaking between its groups
const keepTogether = (text: string) => text.replace(/e-mail/gi, m => m.replace('-', '‑')).replace(/\+\d+(?: \d+)+/g, m => m.replace(/ /g, ' '));

// changes an element's own text by editing Sohis's text node in place, so Sohis can still update it later
const setText = (el: Element | null | undefined, text: string) => {
  const nodes = Array.from(el?.childNodes ?? []).filter((node): node is Text => node.nodeType === Node.TEXT_NODE && !!node.nodeValue?.trim());
  if (!nodes.length || (nodes.length === 1 && nodes[0].nodeValue === text)) return;
  nodes[0].nodeValue = text;
  nodes.slice(1).forEach(node => { node.nodeValue = ''; });
};

// redraws a step 2 amount ("650.00 PLN") in the site's format and returns it; the raw value is kept in data-amount
const amountIn = (el: HTMLElement | null | undefined, i18n: I18n) => {
  if (!el) return 0;
  if (el.textContent !== el.dataset.shown) el.dataset.amount = String(Number(el.textContent?.replace(/[^\d.]/g, '')) || 0);
  const amount = Number(el.dataset.amount);
  const shown = formatMoney(i18n, amount);
  setText(el, shown);
  el.dataset.shown = el.textContent ?? '';
  return amount;
};

// step 1 prices by room name, so step 2 can say how much the discount saved
const stepOnePrices = new Map<string, { total: number; original: number }>();

// redraws each room card's price as "badge + old price / price / Za 2 noce · 540,50 zł / noc";
// the values go into CSS variables because the widget theme shows them with pseudo-elements
const decoratePrices = (root: ShadowRoot, i18n: I18n) => {
  const { t, tp } = i18n;
  const money = (value: number) => formatMoney(i18n, value);
  root.querySelectorAll<HTMLElement>('.card-room .card-price').forEach(price => {
    const nights = Number(price.closest('.card-room')?.querySelector('.card-nights')?.textContent?.match(/\d+/g)?.pop());
    const total = numberIn(Array.from(price.childNodes).filter(n => n.nodeType === Node.TEXT_NODE).map(n => n.textContent).join(''));
    // unreadable price: drop the redraw so Sohis's own price shows instead of an old one
    if (!nights || !total) {
      ['--price', '--old-price', '--discount', '--stay'].forEach(name => setVar(price, name, null));
      delete price.dataset.total;
      delete price.dataset.redrawn;
      return;
    }
    const original = numberIn(price.querySelector('.text-decoration-line-through')?.textContent);
    const discount = original > total ? Math.round((1 - total / original) * 100) : 0;
    const vars: Record<string, string | null> = {
      '--price': money(total),
      '--old-price': discount ? money(original) : null,
      '--discount': discount ? `−${discount}%` : null,
      '--stay': `${t('reservation.stayFor', { nights: tp('reservation.nights', nights) })} · ${money(Math.round(total / nights * 100) / 100)} ${t('reservation.perNight')}`,
    };
    Object.entries(vars).forEach(([name, value]) => setVar(price, name, value));
    price.dataset.total = String(total);
    price.dataset.redrawn = 'true';
    const name = roomName(price.closest('.card-room')?.querySelector('.card-title')?.textContent ?? '');
    if (name) stepOnePrices.set(name, { total, original: Math.max(original, total) });
  });
};

// "4 apartamenty dostępne" above the list, plus "Najtańszy" on the cheapest card
const decorateCards = (root: ShadowRoot, { t, tp }: I18n) => {
  const cards = Array.from(root.querySelectorAll<HTMLElement>('.card-room'));
  setVar(cards[0]?.closest<HTMLElement>('.text-center.mt-5'), '--results', cards.length ? tp('reservation.available', cards.length) : null);
  const totals = cards.map(card => Number(card.querySelector<HTMLElement>('.card-price')?.dataset.total) || Infinity);
  const cheapest = Math.min(...totals);
  cards.forEach((card, i) => {
    const onlyCheapest = Number.isFinite(cheapest) && totals.filter(total => total === cheapest).length === 1;
    setVar(card, '--cheapest', cards.length > 1 && onlyCheapest && totals[i] === cheapest ? t('reservation.cheapest') : null);
    const title = card.querySelector('span.card-title');
    setText(title, roomName(title?.textContent ?? ''));
  });
  // Sohis writes the area as "36m2", in the cards and in the room popup
  root.querySelectorAll('.card-room, .modal').forEach(el => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (/\dm2\b/.test(node.textContent ?? '')) node.textContent = node.textContent!.replace(/(\d)m2\b/g, '$1 m²');
    }
  });
};

// phones: "pt., 4 gru – nd., 6 gru" instead of the cut-off "piątek, 4.12.2026 - niedziel…"; without two readable dates Sohis's text stays
const decorateDates = (root: ShadowRoot, { intl, lang }: I18n) => {
  const span = root.querySelector<HTMLElement>('#sohis-booking-header .dropdown:not(.filter-person-dropdown) > .dropdown-toggle span');
  if (!span) return;
  const stay = readStay(span.textContent ?? '', lang);
  const short = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString(intl, { weekday: 'short', day: 'numeric', month: 'short' });
  const text = stay && `${short(stay.from)} – ${short(stay.to)}`;
  setVar(span, '--short-dates', text);
  if (text) span.dataset.shortDates = 'true'; else delete span.dataset.shortDates;
};

// step 2: the summary names what is booked ("Apartament Turkusowy · 4 gru - 6 gru · 2 noce"), hides breakdown rows that only repeat the total or are 0.00, and hints what to write in the notes;
// it also swaps Sohis's shop and hotel wording for the site's, shows amounts as "650 zł" and repeats the step 1 discount under the total
const decorateCart = (root: ShadowRoot, i18n: I18n) => {
  const { t, tp, intl, lang } = i18n;
  const toDate = (text?: string | null) => {
    const [iso] = readDates(text ?? '', lang);
    return iso ? new Date(`${iso}T00:00:00`) : null;
  };
  const short = (date: Date) => date.toLocaleDateString(intl, { day: 'numeric', month: 'short' });
  const items = Array.from(root.querySelectorAll('.card-cart .col-12 > .card'));
  setText(root.querySelector('.card-cart:has(.col-12 > .card) > .card-header h6'), tp('reservation.cartTitle', items.length || 1));
  setText(root.querySelector('.parking-item p.small'), t('reservation.infoParking'));
  setText(root.querySelector('.animals-item p.small'), t('reservation.infoPets'));
  items.forEach(item => amountIn(item.querySelector<HTMLElement>('.card-body p.fw-bold'), i18n));
  root.querySelectorAll<HTMLElement>('.cart-sidebar td.text-end').forEach(cell => amountIn(cell, i18n));
  const names = items.map(item => {
    const title = item.querySelector('.card-title');
    const name = roomName(title?.textContent ?? '');
    setText(title, name);
    return name;
  });
  const lines = items.map((item, i) => {
    const name = names[i];
    const from = toDate(item.querySelector('p:has(> ion-icon[name="enter-outline"])')?.textContent);
    const to = toDate(item.querySelector('p:has(> ion-icon[name="exit-outline"])')?.textContent);
    if (!from || !to) return name;
    return `${name} · ${short(from)} - ${short(to)} · ${tp('reservation.nights', Math.round((to.getTime() - from.getTime()) / 86400000))}`;
  });
  const summary = root.querySelector<HTMLElement>('.cart-sidebar .card-body');
  // a CSS string needs "\A" for a line break, which JSON.stringify writes as "\n"
  const booked = lines.length ? JSON.stringify(lines.join('\n')).replace(/\\n/g, '\\A ') : '';
  if (summary && summary.style.getPropertyValue('--booked') !== booked) {
    if (booked) summary.style.setProperty('--booked', booked); else summary.style.removeProperty('--booked');
  }
  // the theme hides Sohis's item table only while this line replaces it
  if (summary) { if (booked) summary.dataset.booked = 'true'; else delete summary.dataset.booked; }
  const totalEl = root.querySelector<HTMLElement>('.cart-sidebar p.h5.fw-bold');
  const total = amountIn(totalEl, i18n);
  root.querySelectorAll<HTMLTableRowElement>('.cart-sidebar table.small tr').forEach(row => {
    const value = Number((row.lastElementChild as HTMLElement | null)?.dataset.amount ?? 0);
    const hide = total > 0 && (value === 0 || value === total);
    if (hide !== (row.dataset.hide === 'true')) row.dataset.hide = String(hide);
  });
  // only when step 1 priced every booked room and its prices add up to this total, so the saving shown is exact
  const before = names.map(name => stepOnePrices.get(name));
  const known = before.length > 0 && before.every(Boolean) && Math.abs(before.reduce((sum, p) => sum + p!.total, 0) - total) < 0.01;
  const saved = known ? before.reduce((sum, p) => sum + p!.original - p!.total, 0) : 0;
  setVar(totalEl?.parentElement, '--saved', saved > 0 ? t('reservation.discountIncluded', { amount: formatMoney(i18n, saved) }) : null);
  // payment methods: Sohis shows the panel's Polish texts in every language, so the page writes its own (matched by content, so a new order can't swap them)
  root.querySelectorAll<HTMLElement>('.payment-method-card').forEach(card => {
    if (!card.dataset.method) card.dataset.method = /miejsc/i.test(card.textContent ?? '') ? 'spot' : /przelew|blik/i.test(card.textContent ?? '') ? 'transfer' : 'other';
    const texts = { transfer: ['payTransferTitle', 'payTransferText'], spot: ['paySpotTitle', 'paySpotText'] } as const;
    const keys = texts[card.dataset.method as keyof typeof texts];
    if (!keys) return;
    setText(card.querySelector('.d-flex.flex-column > div:first-child > b'), t(`reservation.${keys[0]}`));
    setText(card.querySelector('.d-flex.flex-column > div:nth-child(2)'), keepTogether(t(`reservation.${keys[1]}`)));
  });
  // with an invoice ("Tak") the only method is transfer, without one it is payment on arrival; the other card is hidden and the shown one selected
  const invoice = !!root.querySelector('form .float-md-end:has(> .btn-outline-secondary) > .btn-secondary:last-child');
  const spotCard = root.querySelector<HTMLElement>('.payment-method-card[data-method="spot"]');
  const transferCard = root.querySelector<HTMLElement>('.payment-method-card[data-method="transfer"]');
  if (spotCard && transferCard) {
    const [shown, other] = invoice ? [transferCard, spotCard] : [spotCard, transferCard];
    const [shownCol, otherCol] = [shown, other].map(card => card.closest<HTMLElement>('.col-md-4'));
    if (shownCol?.hidden) shownCol.hidden = false;
    if (otherCol && !otherCol.hidden) otherCol.hidden = true;
    if (!shown.classList.contains('selected')) shown.click();
  }
  // the book button says what it does, and a box under "Dodaj kolejną rezerwację" that nothing is charged yet
  const book = root.querySelector<HTMLElement>('.cart-sidebar .btn-action');
  setText(book?.querySelector('.btn-text'), t('reservation.confirmBooking'));
  const anchor = book?.parentElement?.querySelector<HTMLElement>('.btn-action ~ .btn-secondary') ?? book;
  if (anchor && !anchor.nextElementSibling?.classList.contains('site-pay-note')) {
    root.querySelector('.site-pay-note')?.remove();
    const box = document.createElement('div');
    box.className = 'site-pay-note';
    // the tick, "nothing to pay now" and under it a quiet line with the cancellation date
    box.innerHTML = `<i>${svg('<polyline points="20 6 9 17 4 12"/>')}</i><div><strong></strong><span></span></div>`
      + `<small class="site-pay-cancel">${svg('<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>')}<span></span></small>`;
    anchor.after(box);
  }
  const note = anchor?.nextElementSibling;
  const title = note?.querySelector<HTMLElement>(':scope > div > strong');
  const text = note?.querySelector<HTMLElement>(':scope > div > span');
  const cancelRow = note?.querySelector<HTMLElement>('.site-pay-cancel');
  const cancel = cancelRow?.querySelector('span');
  if (title && title.textContent !== t('reservation.payLaterTitle')) title.textContent = t('reservation.payLaterTitle');
  if (text && text.textContent !== keepTogether(t('reservation.payLaterNote'))) text.textContent = keepTogether(t('reservation.payLaterNote'));
  // free cancellation ends 7 days before the earliest arrival; once that day has passed the guest is told it no longer applies
  const arrivals = items.map(item => toDate(item.querySelector('p:has(> ion-icon[name="enter-outline"])')?.textContent)).filter((d): d is Date => !!d);
  const deadline = arrivals.length ? new Date(Math.min(...arrivals.map(d => d.getTime()))) : null;
  deadline?.setDate(deadline.getDate() - 7);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const late = !!deadline && deadline < today;
  // some languages end the date itself with a full stop
  const cancelText = !deadline ? '' : late ? t('reservation.lateCancellation') : t('reservation.freeCancellation', { date: deadline.toLocaleDateString(intl, { day: 'numeric', month: 'long' }) }).replace(/\.\.$/, '.');
  if (cancel && cancelRow) {
    if (cancel.textContent !== cancelText) cancel.textContent = cancelText;
    if (cancelRow.hidden !== !cancelText) cancelRow.hidden = !cancelText;
    if (cancelRow.dataset.late !== String(late)) cancelRow.dataset.late = String(late);
  }
  // one clear message per field instead of Sohis's generic "Wartość wymagana"
  const errors = [
    ['name', 'errName'], ['surname', 'errSurname'], ['phone', 'errPhone'], ['email', 'errEmail'],
    ['nip', 'errNip'], ['companyName', 'errCompanyName'], ['companyStreet', 'errStreet'], ['companyPropertyNumber', 'errBuilding'], ['companyZIPCode', 'errZip'], ['companyCity', 'errCity'],
    ['subject', 'errSubject'], ['content', 'errContent'],
  ] as const;
  errors.forEach(([field, key]) => root.querySelectorAll(`form [name="${field}"] ~ .invalid-feedback`).forEach(el => setText(el, t(`reservation.${key}`))));
  root.querySelectorAll('.form-check:has(> [id^="consent-"]) > .invalid-feedback').forEach(el => setText(el, t('reservation.errConsent')));
  // the right phone keyboard and the browser's own suggestions for the guest's details
  const autofill = { name: 'given-name', surname: 'family-name', phone: 'tel-national', email: 'email' };
  Object.entries(autofill).forEach(([field, value]) => {
    const input = root.querySelector<HTMLInputElement>(`form:has(#inputName) input[name="${field}"]`);
    if (!input || input.autocomplete === value) return;
    input.autocomplete = value;
    if (field === 'phone') input.inputMode = 'tel';
    if (field === 'email') input.inputMode = 'email';
  });
  const notes = root.querySelector<HTMLTextAreaElement>('#inputComments');
  const hint = t('reservation.commentsHint');
  if (notes && notes.placeholder !== hint) notes.placeholder = hint;
};

// icons for the contact links inside the widget, which is outside React (same shapes as the page's help card)
const svg = (inner: string, attrs = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"') => `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" ${attrs}>${inner}</svg>`;
const ICON_PHONE = svg('<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>');
const ICON_MAIL = svg('<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>');
const ICON_WHATSAPP = svg('<path d="M12.04 2a9.9 9.9 0 0 0-8.48 15.02L2 22l5.1-1.53A9.9 9.9 0 1 0 12.04 2zm0 18.13a8.2 8.2 0 0 1-4.2-1.15l-.3-.18-3.03.9.92-2.95-.2-.31a8.23 8.23 0 1 1 6.81 3.69zm4.52-6.16c-.25-.12-1.47-.72-1.7-.8-.22-.09-.39-.13-.55.12-.17.25-.64.8-.78.97-.14.16-.29.18-.54.06a6.75 6.75 0 0 1-3.37-2.95c-.25-.44.25-.41.72-1.36.08-.16.04-.3-.02-.43-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47a.9.9 0 0 0-.65.3 2.74 2.74 0 0 0-.86 2.04c0 1.2.88 2.37 1 2.53.12.17 1.73 2.64 4.2 3.7 1.56.68 2.17.73 2.95.62.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.08.15-1.18-.06-.11-.23-.17-.48-.29z"/>', 'fill="currentColor"');

// step 3: Sohis's thank-you text says "nasz hotel", so the page puts its own apartment wording in its place, keeps the heading and adds the phone, WhatsApp and contact page links, with a home page button under the box
const decorateThanks = (root: ShadowRoot, { t, path }: I18n) => {
  const alert = root.querySelector('.alert-success');
  if (!alert) return;
  const message = t('reservation.thanks');
  const walker = document.createTreeWalker(alert, NodeFilter.SHOW_TEXT);
  const texts: Text[] = [];
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    if (node.textContent?.trim() && !node.parentElement?.closest('.alert-heading, h1, h2, h3, h4, h5, h6, .site-thanks-contact')) texts.push(node);
  }
  if (texts.length && !(texts.length === 1 && texts[0].textContent === message)) {
    texts[0].textContent = message;
    texts.slice(1).forEach(node => { node.textContent = ''; });
  }
  if (!alert.nextElementSibling?.classList.contains('site-thanks-home')) {
    const home = document.createElement('div');
    home.className = 'site-thanks-home';
    const link = document.createElement('a');
    link.href = path('/');
    link.className = 'btn btn-main';
    link.textContent = t('reservation.backHome');
    home.append(link);
    alert.after(home);
  }
  if (alert.querySelector('.site-thanks-contact')) return;
  const contact = document.createElement('div');
  contact.className = 'site-thanks-contact';
  const intro = document.createElement('p');
  intro.textContent = `${t('reservation.thanksQuestions')} ${t('reservation.helpText')}`;
  const actions = document.createElement('div');
  actions.className = 'site-thanks-contact__actions';
  const links: [string, string, string, boolean][] = [
    ['tel:+48607601471', '+48 607 601 471', ICON_PHONE, false],
    ['https://wa.me/48607601471', 'WhatsApp', ICON_WHATSAPP, true],
    [path('/Kontakt'), t('reservation.writeToUs'), ICON_MAIL, false],
  ];
  links.forEach(([href, label, icon, external]) => {
    const link = document.createElement('a');
    link.href = href;
    link.innerHTML = icon;
    link.append(label);
    if (external) { link.target = '_blank'; link.rel = 'noopener noreferrer'; }
    actions.append(link);
  });
  contact.append(intro, actions);
  alert.append(contact);
};

// Sohis guest type 1 is "adult"; at least one adult is required, so its count never drops below 1
const ADULT_INPUT_ID = 'person-count-type-1-number-input';

// replaces the guest picker's tiny number spinners with large − / + controls; they are spans, not buttons,
// because the widget reads the guest counts by their position among the form's fields
const addGuestSteppers = (root: ShadowRoot) => {
  root.querySelectorAll<HTMLInputElement>('.filter-person-dropdown input[type="number"]').forEach(input => {
    const isStepper = (el: Element | null) => el?.classList.contains('site-stepper__btn');
    if (isStepper(input.previousElementSibling) && isStepper(input.nextElementSibling)) return;
    // Sohis redrew the picker without one of our buttons: start over so the field never stays locked without controls
    [input.previousElementSibling, input.nextElementSibling].forEach(el => { if (isStepper(el)) el?.remove(); });
    input.readOnly = false;
    const min = input.id === ADULT_INPUT_ID ? 1 : Number(input.min || 0);
    const label = input.labels?.[0]?.textContent ?? '';
    const refresh = () => minus.setAttribute('aria-disabled', String(Number(input.value) <= min));
    const stepControl = (step: number, sign: string) => {
      const control = document.createElement('span');
      control.className = 'site-stepper__btn';
      control.textContent = sign;
      control.setAttribute('role', 'button');
      control.setAttribute('tabindex', '0');
      control.setAttribute('aria-label', `${label} ${sign}`);
      const change = () => {
        const next = Number(input.value || 0) + step;
        if (next < min) return;
        input.value = String(next);
        refresh();
      };
      control.addEventListener('click', change);
      control.addEventListener('keydown', event => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        change();
      });
      return control;
    };
    const minus = stepControl(-1, '−');
    input.before(minus);
    input.after(stepControl(1, '+'));
    if (Number(input.value) < min) input.value = String(min);
    input.addEventListener('input', refresh);
    refresh();
    // typing is turned off only once both buttons are in place
    input.readOnly = true;
  });
};

// how long the page waits for the Sohis widget before offering a reload and the phone instead
const WIDGET_TIMEOUT_MS = 12000;

const Reservation = () => {
  const i18n = useI18n();
  const { t, tp, lang } = i18n;
  const text = useRef(i18n);
  text.current = i18n;
  const widgetRef = useRef<HTMLElement>(null);
  const [widgetReady, setWidgetReady] = useState(false);
  const [widgetFailed, setWidgetFailed] = useState(false);
  const [step, setStep] = useState(1);
  const steps = [t('reservation.stepDates'), t('reservation.stepStay'), t('reservation.stepConfirm')];
  const [openDocument, setOpenDocument] = useState<'terms' | 'privacy' | 'none'>('none');
  const documentPanel = useRef<HTMLDivElement>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const hasDates = searchParams.has('dateFrom');
  // set by the apartment page's "book" link; the widget then lists only that apartment
  const roomId = searchParams.get('id_room');
  const showAll = useRef(() => {});
  showAll.current = () => {
    const params = new URLSearchParams(searchParams);
    params.delete('id_room');
    setSearchParams(params);
  };
  // dates changed in the widget go to the address, so a refresh or coming back keeps them
  const keepStay = useRef((_stay: Stay) => {});
  keepStay.current = ({ from, to }) => {
    if (searchParams.get('dateFrom') === from && searchParams.get('dateTo') === to) return;
    const params = new URLSearchParams(searchParams);
    params.set('dateFrom', from);
    params.set('dateTo', to);
    setSearchParams(params, { replace: true });
  };
  // restarts the widget for the dates now shown and the same guests
  const [restarts, setRestarts] = useState(0);
  const carriedGroup = useRef<People | null>(null);
  const restartForGroup = useRef((_people: People, _stay: Stay, _keepRoom: boolean) => {});
  restartForGroup.current = (people, stay, keepRoom) => {
    const params = new URLSearchParams(searchParams);
    if (!keepRoom) params.delete('id_room');
    params.set('dateFrom', stay.from);
    params.set('dateTo', stay.to);
    carriedGroup.current = people;
    setSearchParams(params);
    if (!roomId || keepRoom) setRestarts(count => count + 1);
  };
  const [helpInWidget, setHelpInWidget] = useState(false);
  useEffect(loadBookingWidget, []);
  // without dates the widget offers tonight, when minimum stays hide most apartments, so start from next weekend
  useEffect(() => {
    if (hasDates) return;
    const params = new URLSearchParams(searchParams);
    const [from, to] = nextWeekend();
    params.set('dateFrom', toIso(from));
    params.set('dateTo', toIso(to));
    setSearchParams(params, { replace: true });
  }, [hasDates, searchParams, setSearchParams]);
  // the widget renders in a shadow root, so the site's CSS has to be added inside it
  useEffect(() => {
    const widget = widgetRef.current;
    let observer: MutationObserver | undefined;
    let groupBooking: ReturnType<typeof createGroupBooking> | undefined;
    setWidgetReady(false);
    setWidgetFailed(false);
    setHelpInWidget(false);
    customElements.whenDefined('sohis-booking').then(() => {
      const root = widget?.shadowRoot;
      if (!widget || !root || root.getElementById(WIDGET_THEME_ID)) return;
      const style = document.createElement('style');
      style.id = WIDGET_THEME_ID;
      style.textContent = widgetTheme;
      root.appendChild(style);
      // each change runs on its own, so one that breaks after a Sohis update leaves the others (and Sohis itself) working
      const run = (name: string, change: () => void) => {
        try { change(); } catch (error) { console.warn(`Booking widget: "${name}" skipped`, error); }
      };
      const group = createGroupBooking(root, widget, () => text.current, {
        lang, initial: carriedGroup.current, roomId: Number(roomId) || null, restart: (...args) => restartForGroup.current(...args), onStay: stay => keepStay.current(stay), formatMoney,
      });
      carriedGroup.current = null;
      groupBooking = group;
      root.addEventListener('click', rememberOpenedRoom, true);
      observer = new MutationObserver(() => {
        // ready once Sohis shows anything, so a renamed element never leaves the placeholder over a working widget
        if (root.getElementById('sohis-booking-header') || Array.from(root.children).some(el => el.tagName !== 'STYLE' && el.textContent?.trim())) setWidgetReady(true);
        run('prices', () => decoratePrices(root, text.current));
        run('cards', () => decorateCards(root, text.current));
        run('texts', () => translateWidget(root, text.current));
        run('dates', () => decorateDates(root, text.current));
        run('cart', () => decorateCart(root, text.current));
        run('thanks', () => decorateThanks(root, text.current));
        run('group', group.tick);
        run('guests', () => addGuestSteppers(root));
        // opened for one apartment: a bar above the results brings back the full list
        run('show all', () => {
          const results = root.querySelector('.text-center.mt-5');
          if (!roomId || !results || root.querySelector('.site-show-all')) return;
          const params = new URLSearchParams(window.location.search);
          params.delete('id_room');
          const bar = document.createElement('div');
          bar.className = 'site-show-all';
          const note = document.createElement('span');
          note.textContent = text.current.t('reservation.onlySelected');
          const link = document.createElement('a');
          link.href = `${window.location.pathname}?${params}`;
          link.textContent = text.current.t('reservation.showAll');
          link.addEventListener('click', event => {
            event.preventDefault();
            showAll.current();
          });
          bar.append(note, link);
          results.before(bar);
        });
        // a slot above Sohis's footer shows the page's help card there, so the "SOHIS Booking Engine" line stays last
        run('help slot', () => {
          const footer = root.querySelector('footer');
          if (!footer) return;
          if (!footer.previousElementSibling?.matches('slot[name="site-help"]')) {
            const slot = document.createElement('slot');
            slot.name = 'site-help';
            footer.before(slot);
          }
          setHelpInWidget(true);
        });
        run('sort icon', () => root.querySelector('#sorting-options-dropdown-component ion-icon[name="funnel"]')?.setAttribute('name', 'swap-vertical-outline'));
        // from step 2 the widget has its own "back to offer" link, so the page hides its own
        run('step', () => setStep(root.querySelectorAll('.form-stepper .form-stepper-active').length || 1));
        // Sohis's consent links point to PDFs the site doesn't have, so they open the site's own documents instead
        run('documents', () => root.querySelectorAll<HTMLAnchorElement>('label[for^="consent-"] a:not([data-site-document])').forEach(link => {
          link.dataset.siteDocument = 'true';
          link.addEventListener('click', event => {
            event.preventDefault();
            setOpenDocument(/regulamin/i.test(link.href) ? 'terms' : 'privacy');
          });
        }));
        // the phone-only sticky booking button shows the total next to its label
        run('total', () => {
          const total = root.querySelector('.cart-sidebar p.h5.fw-bold')?.textContent?.trim();
          setVar(root.querySelector<HTMLElement>('.cart-sidebar .btn-action'), '--total', total ? ` · ${total}` : null);
        });
        // the widget always opens the room popup on the offer tab, so switch it to the room description
        run('room tab', () => {
          const tab = root.querySelector<HTMLElement>('#room-info-tab-tab-roomInfo:not([data-auto-opened])');
          if (!tab) return;
          tab.dataset.autoOpened = 'true';
          tab.click();
        });
      });
      // aria-expanded tells when the calendar closes
      observer.observe(root, { childList: true, characterData: true, subtree: true, attributeFilter: ['aria-expanded'] });
    });
    return () => { observer?.disconnect(); groupBooking?.stop(); };
  }, [lang, hasDates, roomId, restarts]);
  // Sohis down, blocked by an ad-blocker or a slow connection: stop showing the loading placeholder forever
  useEffect(() => {
    if (widgetReady || !hasDates) return;
    const timer = setTimeout(() => setWidgetFailed(true), WIDGET_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [widgetReady, hasDates, lang, roomId, restarts]);
  useEffect(() => {
    if (openDocument === 'none') return;
    documentPanel.current?.focus();
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpenDocument('none'); };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [openDocument]);
  // step 3 has the phone inside the thank-you box, so this card would only repeat it
  const help = step < 3 && (
    <aside className="reservation-page__help" slot={helpInWidget ? 'site-help' : undefined}>
      <div>
        <h2>{t('reservation.help')}</h2>
        <p>{t('reservation.helpText')}</p>
      </div>
      <div className="reservation-page__help-actions">
        <a href="tel:+48607601471"><FiPhone aria-hidden="true" /> +48 607 601 471</a>
        <a href="https://wa.me/48607601471" target="_blank" rel="noopener noreferrer"><FaWhatsapp aria-hidden="true" /> WhatsApp</a>
        <LangLink to="/Kontakt"><FiMail aria-hidden="true" /> {t('reservation.writeToUs')}</LangLink>
      </div>
    </aside>
  );
  return (
  <div className="reservation-page">
    <PageMeta title={t('meta.reservationTitle')} description={t('meta.reservationDescription')} path='/Rezerwacje' />
    <ScrollToTop />
    <main className="reservation-page__main">
      <div className="reservation-page__top">
        <LangLink className="reservation-page__logo" to="/">
          <img src="/img/logo-dark.svg" alt={t('brand.name')} width={2139} height={973} />
        </LangLink>
        {/* follows the widget's own (hidden) steps; on phones only the current one shows, as "Krok 1 z 3 · …" */}
        <ol className="reservation-page__steps">
          {steps.map((label, i) => (
            <li key={label} className={i + 1 < step ? 'is-done' : i + 1 === step ? 'is-current' : undefined} aria-current={i + 1 === step ? 'step' : undefined}>
              <span className="reservation-page__step-dot" aria-hidden="true">{i + 1 < step ? <FiCheck /> : i + 1}</span>
              <span className="reservation-page__step-count">{t('reservation.step')} {i + 1} {t('reservation.stepOf')} {steps.length} · </span>
              {label}
            </li>
          ))}
        </ol>
        {step === 1 && (
          <LangLink className="reservation-page__back" to="/" state={{ scrollTo: 'apartments' }}>
            <FiArrowLeft aria-hidden="true" /> {t('reservation.back')}
          </LangLink>
        )}
      </div>
      <header className="reservation-page__intro">
        <h1>{t('reservation.title')}</h1>
        <div className="reservation-page__rating">
          {reviewsData.scores.map(({ source, logo, value, max, count, url }) => (
            <a key={source} href={url} target="_blank" rel="noopener noreferrer">
              <img src={logo} alt={source} height={16} />
              <FaStar aria-hidden="true" />
              <span><strong>{value.toLocaleString(i18n.intl, { minimumFractionDigits: 1 })}</strong>/{max} · {tp('reviews.count', count)}</span>
            </a>
          ))}
        </div>
      </header>
      <section className="reservation-page__booking" aria-label={t('reservation.bookingLabel')} aria-busy={!widgetReady}>
        {!widgetReady && widgetFailed && (
          <div className="reservation-page__error" role="alert">
            <h2>{t('reservation.loadErrorTitle')}</h2>
            <p>{t('reservation.loadErrorText')}</p>
            <div className="reservation-page__help-actions">
              <button type="button" onClick={() => window.location.reload()}><FiRefreshCw aria-hidden="true" /> {t('reservation.retry')}</button>
            </div>
          </div>
        )}
        {!widgetReady && !widgetFailed && (
          <div className="reservation-page__skeleton" aria-hidden="true">
            <div className="reservation-page__skeleton-bar" />
            <div className="reservation-page__skeleton-card" />
            <div className="reservation-page__skeleton-card" />
          </div>
        )}
        {/* texts the widget theme shows in place of Sohis's own (guest picker heading, search bar labels) */}
        {/* the widget reads id_room only when it starts, so it restarts when the filter is removed */}
        {hasDates && <sohis-booking ref={widgetRef} key={`${lang}-${roomId ?? 'all'}-${restarts}`} id-place={PLACE_ID} lang={lang} sort="asc" className="reservation-page__widget"
          style={{
            '--guests-title': JSON.stringify(t('reservation.guestsTitle')),
            '--dates-label': JSON.stringify(t('reservation.datesLabel')),
            '--guests-label': JSON.stringify(t('reservation.guestsLabel')),
            '--multi-label': JSON.stringify(t('reservation.multiBooking')),
            '--sort-prefix': JSON.stringify(t('reservation.sortPrefix')),
            '--checkin-time': JSON.stringify(` · ${t('reservation.checkInTime')}`),
            '--checkout-time': JSON.stringify(` · ${t('reservation.checkOutTime')}`),
          } as CSSProperties}>{helpInWidget && help}</sohis-booking>}
      </section>
      {/* until the widget has its slot (loading, failed or no dates) the card stays below it */}
      {!helpInWidget && help}
    </main>
    {openDocument !== 'none' && (
      <div className="reservation-page__document" onClick={event => { if (event.target === event.currentTarget) setOpenDocument('none'); }}>
        <div className="reservation-page__document-panel" role="dialog" aria-modal="true" tabIndex={-1} ref={documentPanel}
          aria-label={t(openDocument === 'terms' ? 'documents.termsTitle' : 'documents.privacyTitle')}>
          <Documentations type={openDocument} updateContactState={setOpenDocument} />
        </div>
      </div>
    )}
    <Footer visible={true} />
  </div>
  );
};

export default Reservation;
