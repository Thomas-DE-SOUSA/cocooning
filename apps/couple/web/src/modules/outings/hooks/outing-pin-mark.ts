import {
    type OutingMapPinKind,
    OutingMapPinKindEnum,
} from '../view-models/outings-map.view-model';

const PIN_DOT = 'size-2.5 rounded-full bg-card';
// R15: a memory carries a heart, turned back upright inside the turned drop.
const PIN_HEART = 'size-3.5 rotate-45 fill-card';
const HEART_PATH =
    'M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z';
const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';

// R15: inside the drop of a pin, a dot for a date to do, a heart for a memory.
export function pinMark(kind: OutingMapPinKind): Element {
    if (kind === OutingMapPinKindEnum.PLANNED) {
        const dot = document.createElement('span');
        dot.className = PIN_DOT;
        return dot;
    }
    const heart = document.createElementNS(SVG_NAMESPACE, 'svg');
    heart.setAttribute('viewBox', '0 0 24 24');
    heart.setAttribute('aria-hidden', 'true');
    heart.setAttribute('class', PIN_HEART);
    const path = document.createElementNS(SVG_NAMESPACE, 'path');
    path.setAttribute('d', HEART_PATH);
    heart.append(path);
    return heart;
}
