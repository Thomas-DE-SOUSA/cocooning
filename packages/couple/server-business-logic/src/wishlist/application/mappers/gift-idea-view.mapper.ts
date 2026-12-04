import type { WishDesireLevel } from '@cocooning/couple-shared-kernel/enums';
import type { GiftIdea } from '../../domain/models/gift-idea.aggregate';

// The one shape of a gift idea, read by its author only (R13): the card of a wish without label nor claim (R14),
// with « Je vais l'offrir » and « Acheté » (R15).
export type GiftIdeaView = {
    readonly giftIdeaId: string;
    readonly title: string;
    readonly priceCents: number | null;
    readonly size: string | null;
    readonly shoeSize: string | null;
    readonly color: string | null;
    readonly link: string | null;
    readonly note: string | null;
    readonly desireLevel: WishDesireLevel;
    readonly planned: boolean;
    readonly purchased: boolean;
    readonly photoId: string | null;
    readonly updatedAt: Date;
};

export const toGiftIdeaView = (giftIdea: GiftIdea): GiftIdeaView => {
    const snapshot = giftIdea.toSnapshot();
    return {
        giftIdeaId: snapshot.id,
        title: snapshot.title,
        priceCents: snapshot.priceCents,
        size: snapshot.size,
        shoeSize: snapshot.shoeSize,
        color: snapshot.color,
        link: snapshot.link,
        note: snapshot.note,
        desireLevel: snapshot.desireLevel,
        planned: snapshot.planned,
        purchased: snapshot.purchased,
        photoId: snapshot.photo === null ? null : snapshot.photo.photoId,
        updatedAt: giftIdea.updatedAt,
    };
};

export const toGiftIdeaViews = (
    giftIdeas: ReadonlyArray<GiftIdea>,
): ReadonlyArray<GiftIdeaView> => giftIdeas.map(toGiftIdeaView);
