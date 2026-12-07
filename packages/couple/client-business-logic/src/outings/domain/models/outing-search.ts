import type {
    OutingLabelResponse,
    OutingResponse,
} from '@cocooning/couple-contract/outings';
import { toOutingSearchText } from './outing-search-text';

type Searchable = Pick<
    OutingResponse,
    'name' | 'address' | 'cuisine' | 'labelId'
>;
type LabelName = Pick<OutingLabelResponse, 'outingLabelId' | 'name'>;

const WORD_SEPARATOR = /\s+/;

const searchedWordsOf = (query: string): readonly string[] =>
    toOutingSearchText(query)
        .split(WORD_SEPARATOR)
        .filter((word) => word !== '');

const textsOf = (
    outing: Searchable,
    labels: readonly LabelName[],
): readonly string[] =>
    [
        outing.name,
        outing.address,
        outing.cuisine,
        labels.find(({ outingLabelId }) => outingLabelId === outing.labelId)
            ?.name ?? null,
    ]
        .filter((text): text is string => text !== null)
        .map(toOutingSearchText);

// R9: the dates I see whose name, address, cuisine or label holds every word typed, without case nor accents; an
// empty search keeps them all, in their order.
export const searchOutings = <T extends Searchable>(
    outings: readonly T[],
    labels: readonly LabelName[],
    query: string,
): readonly T[] => {
    const words = searchedWordsOf(query);
    if (words.length === 0) return outings;
    return outings.filter((outing) => {
        const texts = textsOf(outing, labels);
        return words.every((word) => texts.some((text) => text.includes(word)));
    });
};
