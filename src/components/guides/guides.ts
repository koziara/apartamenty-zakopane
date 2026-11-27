import type { Trail } from '../nearbyTrails/trails';

// Language-neutral photos and links for the guide pages. Text lives in i18n/locales/*/guides.json, matched by index.
// An empty photo uses the illustrated placeholder; url opens a website, otherwise mapQuery opens Google Maps.
export type GuideKey = 'winter' | 'attractions' | 'morskieOko' | 'thermalPools';

export type GuideItem = {
  id: string;
  mapQuery: string;
  url?: string;
  photo: string;
  illustration: Trail['illustration'];
};

export type Guide = {
  path: string;
  infoUrl?: string; // link shown under the notes, labelled by the page's infoLink text
  heroPhoto: string;
  heroIllustration: Trail['illustration'];
  items: GuideItem[];
};

export const guideKeys: GuideKey[] = ['winter', 'attractions', 'morskieOko', 'thermalPools'];

export const guides: Record<GuideKey, Guide> = {
  winter: {
    path: '/Zima',
    heroPhoto: '/img/guides/winter/winter-hero.webp',
    heroIllustration: 'summit',
    items: [
      { id: 'szymoszkowa', mapQuery: 'Stacja narciarska Szymoszkowa, Zakopane', photo: '/img/guides/winter/szymoszkowa.webp', illustration: 'summit' },
      { id: 'nosal', mapQuery: 'Nosal Ski Resort, Zakopane', photo: '/img/guides/winter/nosal.webp', illustration: 'forest' },
      { id: 'kasprowy', mapQuery: 'Kasprowy Wierch, kolej linowa Kuźnice', photo: '/img/guides/winter/kasprowy.webp', illustration: 'summit' },
      { id: 'bialka', mapQuery: 'Kotelnica Białczańska, Białka Tatrzańska', photo: '/img/guides/winter/bialka.webp', illustration: 'valley' },
    ],
  },
  attractions: {
    path: '/Atrakcje',
    heroPhoto: '/img/guides/attractions/attractions-hero.webp',
    heroIllustration: 'valley',
    items: [
      { id: 'krupowki', mapQuery: 'Krupówki, Zakopane', photo: '/img/guides/attractions/krupowki.webp', illustration: 'valley' },
      { id: 'gubalowka', mapQuery: 'Kolej na Gubałówkę, Zakopane', photo: '/img/guides/attractions/gubalowka.webp', illustration: 'summit' },
      { id: 'wielka-krokiew', mapQuery: 'Wielka Krokiew, Zakopane', photo: '/img/guides/attractions/wielka-krokiew.webp', illustration: 'forest' },
      { id: 'atma', mapQuery: 'Muzeum Karola Szymanowskiego Atma, Zakopane', photo: '/img/guides/attractions/atma.webp', illustration: 'forest' },
    ],
  },
  morskieOko: {
    path: '/Morskie-Oko',
    infoUrl: 'https://tpn.gov.pl/morskie-oko-w-pigulce',
    heroPhoto: '/img/guides/morskie-oko/morskie-oko-hero.webp',
    heroIllustration: 'waterfall',
    items: [
      { id: 'bus', mapQuery: 'Palenica Białczańska', photo: '/img/guides/morskie-oko/bus.webp', illustration: 'valley' },
      { id: 'car', mapQuery: 'Parking Palenica Białczańska', photo: '/img/guides/morskie-oko/car.webp', illustration: 'forest' },
      { id: 'e-bus', mapQuery: 'Włosienica, Tatry', url: 'https://tpn.gov.pl/e-busy-do-morskiego-oka', photo: '/img/guides/morskie-oko/e-bus.webp', illustration: 'valley' },
      { id: 'walk', mapQuery: 'Morskie Oko, Tatry', photo: '/img/guides/morskie-oko/walk.webp', illustration: 'waterfall' },
    ],
  },
  thermalPools: {
    path: '/Termy',
    heroPhoto: '/img/guides/thermal-pools/thermal-pools-hero.webp',
    heroIllustration: 'waterfall',
    items: [
      { id: 'zakopianskie', mapQuery: 'Termy Zakopiańskie, Zakopane', photo: '/img/guides/thermal-pools/zakopianskie.webp', illustration: 'waterfall' },
      { id: 'chocholowskie', mapQuery: 'Chochołowskie Termy, Chochołów', photo: '/img/guides/thermal-pools/chocholowskie.webp', illustration: 'valley' },
      { id: 'bukovina', mapQuery: 'Termy Bukovina, Bukowina Tatrzańska', photo: '/img/guides/thermal-pools/bukovina.webp', illustration: 'forest' },
      { id: 'bania', mapQuery: 'Terma Bania, Białka Tatrzańska', photo: '/img/guides/thermal-pools/bania.webp', illustration: 'waterfall' },
    ],
  },
};

export const guideItemUrl = (item: GuideItem) =>
  item.url ?? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.mapQuery)}`;
