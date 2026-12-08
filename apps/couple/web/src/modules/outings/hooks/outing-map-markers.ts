import type { GeoPoint } from '@cocooning/couple-client-business-logic/outings';
import { cn } from '@cocooning/design-system';
import { Marker } from 'maplibre-gl';
import { NEUTRAL_DOT, TINT_DOT } from '../ui/components/label-tint-classes';
import type { OutingMapPin } from '../view-models/outings-map.view-model';
import { pinMark } from './outing-pin-mark';

const PIN_ATTRIBUTE = 'data-outing-pin';

// A 44 px button around a 28 px drop in the label colour, its point at the bottom (core-frontend.md touch targets).
const PIN_BUTTON =
    'flex size-11 cursor-pointer items-end justify-center pb-1.5 focus-visible:outline-2 focus-visible:outline-ring';
const PIN_DROP =
    'relative flex size-7 -rotate-45 items-center justify-center rounded-full rounded-bl-none border-2 border-card shadow-md';

// No blue in the theme: my position takes the slate of the labels, a dot and its halo, never a drop.
const MY_POSITION_HALO =
    'pointer-events-none flex size-[70px] items-center justify-center rounded-full bg-label-slate/15';
const MY_POSITION_DOT =
    'size-4 rounded-full border-[3px] border-card bg-label-slate shadow-sm';

// MapLibre takes [longitude, latitude].
export const toLngLat = ({
    latitude,
    longitude,
}: GeoPoint): [number, number] => [longitude, latitude];

export const isOutingPinTap = (event: Event): boolean =>
    event.target instanceof Element &&
    event.target.closest(`[${PIN_ATTRIBUTE}]`) !== null;

// R15: one pin per date, named by the date for a screen reader; a touch opens its card.
export function outingPinMarker(
    pin: OutingMapPin,
    onSelect: (outingId: string) => void,
): Marker {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = PIN_BUTTON;
    button.setAttribute(PIN_ATTRIBUTE, '');
    button.setAttribute('aria-label', pin.name);
    const drop = document.createElement('span');
    drop.className = cn(
        PIN_DROP,
        pin.color === null ? NEUTRAL_DOT : TINT_DOT[pin.color],
    );
    drop.append(pinMark(pin.kind));
    button.append(drop);
    button.addEventListener('click', () => onSelect(pin.outingId));
    return new Marker({ element: button, anchor: 'bottom' }).setLngLat(
        toLngLat(pin),
    );
}

// R16, R17: where I am, drawn on this phone only.
export function myPositionMarker(position: GeoPoint, label: string): Marker {
    const halo = document.createElement('span');
    halo.className = MY_POSITION_HALO;
    halo.setAttribute('role', 'img');
    halo.setAttribute('aria-label', label);
    const dot = document.createElement('span');
    dot.className = MY_POSITION_DOT;
    halo.append(dot);
    return new Marker({ element: halo, anchor: 'center' }).setLngLat(
        toLngLat(position),
    );
}
