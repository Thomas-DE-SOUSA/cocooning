import { WishDesireLevelEnum } from '@cocooning/couple-shared-kernel/enums';
import type { GiftIdeaDetailsInput } from '../../domain/value-objects/gift-idea-details';

// An idea with only its title and level, the default of the given steps.
export const SCARF_IDEA: GiftIdeaDetailsInput = {
    title: 'Écharpe en cachemire',
    priceCents: null,
    size: null,
    shoeSize: null,
    color: null,
    link: null,
    note: null,
    desireLevel: WishDesireLevelEnum.MEDIUM,
};

// An idea with every detail filled.
export const WATCH_IDEA: GiftIdeaDetailsInput = {
    title: 'Montre',
    priceCents: 24_900,
    size: 'S',
    shoeSize: '38',
    color: 'Or',
    link: 'https://boutique.example/montre',
    note: 'Bracelet en cuir',
    desireLevel: WishDesireLevelEnum.HIGH,
};
