// What the data of an outbox event must say for its notification to ring; unreadable data notifies nobody, it never blocks the relay.
export const always = (): boolean => true;

// R13: a thing of a note, the agenda or the dates notifies only when shared, after the gesture.
export const createdWith =
    (shared: string) =>
    (data: unknown): boolean =>
        typeof data === 'object' &&
        data !== null &&
        'visibility' in data &&
        data.visibility === shared;

// R13, R16, decision 0087: a new product counts only when it is missing in the home of who is told; one's own home
// is never told.
export const missingAtHome = (data: unknown): boolean =>
    typeof data === 'object' &&
    data !== null &&
    'missingAtHome' in data &&
    data.missingAtHome === true;

// R10 to R12 of wishlist: only the partner who claimed the wish hears of it; the author never learns there was one.
export const claimedByPartner = (data: unknown): boolean =>
    typeof data === 'object' &&
    data !== null &&
    'claimedByPartner' in data &&
    data.claimedByPartner === true;
