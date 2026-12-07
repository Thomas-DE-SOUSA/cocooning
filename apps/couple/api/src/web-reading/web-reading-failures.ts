// What the reading of an address of the couple throws: each context gives its own exceptions (WISH_LINK_*,
// OUTING_LINK_*), so the shared reader stays without a domain (decisions 0061, 0069).
export type WebReadingFailures = {
    readonly forbidden: () => Error;
    readonly unreadable: () => Error;
    readonly tooLarge: (maxBytes: number) => Error;
};
