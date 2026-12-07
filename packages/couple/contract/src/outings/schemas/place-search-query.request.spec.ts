import {
    OUTING_PLACE_QUERY_MAX_LENGTH,
    OUTING_PLACE_QUERY_MIN_LENGTH,
} from '@cocooning/couple-shared-kernel/limits';
import { PlaceSearchQueryRequestSchema } from './place-search-query.request';

describe('Feature: the text of a place search (R9)', () => {
    it('accepts a text without its surrounding spaces', () => {
        expect(
            PlaceSearchQueryRequestSchema.parse({ query: ' da mimmo ' }),
        ).toEqual({ query: 'da mimmo' });
    });

    it.each([
        ['the shortest', 'a'.repeat(OUTING_PLACE_QUERY_MIN_LENGTH)],
        ['the longest', 'a'.repeat(OUTING_PLACE_QUERY_MAX_LENGTH)],
    ])('accepts %s text', (_label, query) => {
        expect(PlaceSearchQueryRequestSchema.safeParse({ query }).success).toBe(
            true,
        );
    });

    it.each([
        ['a missing text', {}],
        [
            'a text too short once trimmed',
            { query: ` ${'a'.repeat(OUTING_PLACE_QUERY_MIN_LENGTH - 1)} ` },
        ],
        [
            'a text too long',
            { query: 'a'.repeat(OUTING_PLACE_QUERY_MAX_LENGTH + 1) },
        ],
    ])('rejects %s', (_label, request) => {
        expect(PlaceSearchQueryRequestSchema.safeParse(request).success).toBe(
            false,
        );
    });
});
