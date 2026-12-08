import 'server-only';
import { serverEnv } from '@/env/server';
import type { OutingsMapStyles } from '../view-models/outings-map.view-model';

// Decision 0071: the OpenFreeMap styles, read per request (never at import: `next build` loads the page without the
// runtime variables) and passed by the page to the browser, which loads them.
export function outingsMapStyles(): OutingsMapStyles {
    return {
        light: serverEnv.OUTINGS_MAP_STYLE_LIGHT_URL,
        dark: serverEnv.OUTINGS_MAP_STYLE_DARK_URL,
    };
}
