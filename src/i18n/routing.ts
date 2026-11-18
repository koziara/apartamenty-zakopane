import routeSlugs from './routeSlugs.json';
import { createRouting } from './routing-core.mjs';

export { routeSlugs };
export const { localizePath, languageFromPath, decodeSegment, legacySlugs } = createRouting(routeSlugs);
