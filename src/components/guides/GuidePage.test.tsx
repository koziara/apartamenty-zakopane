import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { I18nProvider, languages, Lang } from '../../i18n';
import { localizePath } from '../../i18n/routing';
import GuidePage from './GuidePage';
import { guideKeys, guides } from './guides';

beforeEach(() => {
  window.scrollTo = jest.fn();
  window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

const renderAt = (url: string, guide: typeof guideKeys[number]) => render(
  <MemoryRouter initialEntries={[url]}>
    <I18nProvider><GuidePage guide={guide} /></I18nProvider>
  </MemoryRouter>
);

const cases = (Object.keys(languages) as Lang[]).flatMap(lang => guideKeys.map(guide => [lang, guide] as const));

test.each(cases)('%s %s guide renders every card, tip and its page metadata', (lang, guide) => {
  renderAt(localizePath(guides[guide].path, lang), guide);
  const copy = languages[lang].messages.guides[guide];
  const cards = screen.getAllByRole('article');
  expect(cards).toHaveLength(guides[guide].items.length);
  expect(copy.items).toHaveLength(guides[guide].items.length);
  cards.forEach((card, index) => {
    const item = copy.items[index];
    expect(within(card).getByRole('heading', { level: 3 })).toHaveTextContent(item.name);
    expect(card).toHaveTextContent(item.description);
    expect(card).toHaveTextContent(`${item.fact1Label}: ${item.fact1}`);
    expect(card).toHaveTextContent(`${item.fact2Label}: ${item.fact2}`);
    if ('difficulty' in item) expect(card).toHaveTextContent(item.difficulty);
    expect(within(card).getByRole('link')).toHaveAttribute('target', '_blank');
  });
  const tips = screen.getByRole('complementary');
  copy.tips.forEach(tip => expect(tips).toHaveTextContent(`${tip.title}${/[?؟]$/.test(tip.title) ? '' : ':'} ${tip.text}`));
  if ('timeNote' in copy) {
    expect(screen.getByText(copy.timeNote)).toBeInTheDocument();
    expect(screen.getByText(copy.conditionsNote)).toBeInTheDocument();
  }
  expect(document.title).toBe(copy.metaTitle);
  expect(document.querySelector('meta[name="description"]')).toHaveAttribute('content', copy.metaDescription);
  expect(document.querySelector('link[rel="canonical"]')).toHaveAttribute('href', new URL(localizePath(guides[guide].path, lang), 'https://www.apartamentydolinastrazyska.pl').href);
});

test('links to the other guides and the trails page, but not to itself', () => {
  renderAt('/termy', 'thermalPools');
  const more = screen.getByRole('navigation', { name: 'Więcej w przewodniku' });
  expect(within(more).getByRole('link', { name: 'Szlaki w pobliżu' })).toHaveAttribute('href', '/szlaki');
  expect(within(more).getByRole('link', { name: 'Zima i narty' })).toHaveAttribute('href', '/zima');
  expect(within(more).queryByRole('link', { name: 'Termy i baseny' })).not.toBeInTheDocument();
});

test('a guide links to every visible apartment in its own language', () => {
  renderAt('/en/thermal-pools', 'thermalPools');
  const section = screen.getByRole('region', { name: 'Our apartments in Zakopane' });
  expect(within(section).getAllByRole('link').map(link => link.getAttribute('href')))
    .toEqual([1, 2, 3, 4, 5, 6].map(id => `/en/apartment/${id}`));
});

test('the navbar guide dropdown opens, lists every guide and closes on Escape', () => {
  renderAt('/en/attractions', 'attractions');
  const trigger = screen.getAllByRole('button', { name: 'Guide' })[0];
  expect(trigger).toHaveAttribute('aria-expanded', 'false');
  fireEvent.click(trigger);
  expect(trigger).toHaveAttribute('aria-expanded', 'true');
  const panel = document.getElementById(trigger.getAttribute('aria-controls')!)!;
  expect(within(panel).getAllByRole('link').map(link => link.getAttribute('href')))
    .toEqual(['/en/hiking-trails', '/en/winter-skiing', '/en/attractions', '/en/morskie-oko', '/en/thermal-pools']);
  expect(within(panel).getByRole('link', { name: 'Attractions' })).toHaveAttribute('aria-current', 'page');
  fireEvent.keyDown(document, { key: 'Escape' });
  expect(trigger).toHaveAttribute('aria-expanded', 'false');
});

test('a translated guide uses its own text and links to the other guides by their translated names', () => {
  const sk = languages.sk.messages.guides;
  expect(sk.winter.heading).toBe('Zjazdovky v okolí');
  expect(sk.thermalPools.navLabel).toBe('Termálne kúpaliská a bazény');
  expect(sk.thermalPools.heading).toBe('Termálne kúpaliská a bazény v okolí');
  renderAt('/sk/zima-lyzovanie', 'winter');
  expect(screen.getByRole('heading', { level: 2, name: 'Zjazdovky v okolí' })).toBeInTheDocument();
  const more = screen.getByRole('navigation', { name: 'Viac v sprievodcovi' });
  expect(within(more).getByRole('link', { name: 'Termálne kúpaliská a bazény' })).toHaveAttribute('href', '/sk/termalne-kupaliska');
});

test('Morskie Oko links the e-bus card and the park information to the TPN website', () => {
  renderAt('/morskie-oko', 'morskieOko');
  expect(screen.getByRole('link', { name: 'E-bus TPN - Sprawdź przejazdy (nowa karta)' })).toHaveAttribute('href', 'https://tpn.gov.pl/e-busy-do-morskiego-oka');
  expect(screen.getByRole('link', { name: 'Bus - Zobacz na mapie (nowa karta)' }).getAttribute('href')).toContain('google.com/maps');
  expect(screen.getByRole('link', { name: 'Informacje TPN (nowa karta)' })).toHaveAttribute('href', 'https://tpn.gov.pl/morskie-oko-w-pigulce');
});
