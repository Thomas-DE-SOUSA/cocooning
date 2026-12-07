import {
    A_DONE_OUTING,
    A_PRIVATE_OUTING,
    AN_OUTING,
    AN_OUTING_LABEL_LIST,
} from '../../../testing/outings-fixtures';
import { searchOutings } from './outing-search';
import { isSameOutingText } from './outing-search-text';

const LABELS = AN_OUTING_LABEL_LIST.items;
const WEEKEND = {
    ...A_DONE_OUTING,
    name: 'Week-end à Étretat',
    address: null,
    cuisine: null,
    labelId: 'unknown-label',
};
const OUTINGS = [AN_OUTING, A_PRIVATE_OUTING, WEEKEND];

const namesFound = (query: string) =>
    searchOutings(OUTINGS, LABELS, query).map(({ name }) => name);

describe('Feature: the search over the dates I see (R9)', () => {
    it.each(['', '   '])('keeps every date for the search %p', (query) => {
        expect(searchOutings(OUTINGS, LABELS, query)).toBe(OUTINGS);
    });

    it.each([
        ['its name', 'mimmo', ['Da Mimmo']],
        ['its address', 'tuileries', ['Musée de l’Orangerie']],
        ['its cuisine', 'ITALIEN', ['Da Mimmo']],
        ['its label name', 'expo', ['Musée de l’Orangerie']],
        ['without accents', 'etretat', ['Week-end à Étretat']],
        ['with accents typed', 'musée', ['Musée de l’Orangerie']],
    ])('finds a date by %s', (_label, query, names) => {
        expect(namesFound(query)).toEqual(names);
    });

    it('needs every word, each in any field (« comptoir paris »)', () => {
        expect(namesFound('mimmo paris')).toEqual(['Da Mimmo']);
        expect(namesFound('mimmo tuileries')).toEqual([]);
    });

    it('keeps the order of the list', () => {
        expect(namesFound('paris')).toEqual([
            'Da Mimmo',
            'Musée de l’Orangerie',
        ]);
    });
});

describe('Feature: two cuisines typed apart are the same (R11)', () => {
    it('compares without case nor accents', () => {
        expect(isSameOutingText(' Coréen', 'coreen')).toBe(true);
        expect(isSameOutingText('Coréen', 'Japonais')).toBe(false);
    });
});
