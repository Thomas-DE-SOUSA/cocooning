import {
    type PairedCouple,
    PairedCoupleProvider,
} from '../../../domain/ports/paired-couple.provider';

// The formed couples, by partner, as pairing would answer them: the couple and the other partner.
export class FakePairedCoupleProvider extends PairedCoupleProvider {
    private couples: ReadonlyMap<string, PairedCouple> = new Map();

    givenPairedCouple(
        coupleId: string,
        userIds: readonly [string, string],
    ): void {
        const [first, second] = userIds;
        this.couples = new Map([
            ...this.couples,
            [first, { coupleId, partnerId: second }],
            [second, { coupleId, partnerId: first }],
        ]);
    }

    override findPairedCoupleOf(userId: string): Promise<PairedCouple | null> {
        return Promise.resolve(this.couples.get(userId) ?? null);
    }
}
