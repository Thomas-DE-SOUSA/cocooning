// What the data of an outbox event must say for its notification to ring; unreadable data notifies nobody, it never blocks the relay.
export const always = (): boolean => true;

// A created note or calendar event notifies only when shared.
export const createdWith =
    (shared: string) =>
    (data: unknown): boolean =>
        typeof data === 'object' &&
        data !== null &&
        'visibility' in data &&
        data.visibility === shared;

// R10 to R12 of wishlist: only the partner who claimed the wish hears of it; the author never learns there was one.
export const claimedByPartner = (data: unknown): boolean =>
    typeof data === 'object' &&
    data !== null &&
    'claimedByPartner' in data &&
    data.claimedByPartner === true;
