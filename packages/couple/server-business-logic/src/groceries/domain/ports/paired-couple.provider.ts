// Decision 0041: the only lookup of the context without a coupleId, since it finds that coupleId.
// Answers the couple only once it is formed, with the other partner (decision 0087); a pending or cancelled couple
// answers null.
export type PairedCouple = {
    readonly coupleId: string;
    readonly partnerId: string;
};

export abstract class PairedCoupleProvider {
    abstract findPairedCoupleOf(userId: string): Promise<PairedCouple | null>;
}
