import {
    CreateWishLabelUseCase,
    DeleteWishLabelUseCase,
    EditWishLabelUseCase,
    ListWishLabelsUseCase,
} from '@cocooning/couple-server-business-logic/wishlist';
import { wishlistUseCase } from './wishlist-use-case.factory';

const labelMutation = <T>(
    token: new (
        ...args: ConstructorParameters<typeof EditWishLabelUseCase>
    ) => T,
) =>
    wishlistUseCase(
        token,
        (d) =>
            new token(
                d.labelRepository,
                d.labelPreconditions,
                d.clock,
                d.publishing,
            ),
    );

// The wish labels shared by the couple (R6).
export const LABEL_USE_CASES = [
    wishlistUseCase(
        ListWishLabelsUseCase,
        (d) => new ListWishLabelsUseCase(d.labelRepository),
    ),
    labelMutation(CreateWishLabelUseCase),
    labelMutation(EditWishLabelUseCase),
    wishlistUseCase(
        DeleteWishLabelUseCase,
        (d) =>
            new DeleteWishLabelUseCase(
                d.labelRepository,
                d.repository,
                d.labelPreconditions,
                d.unitOfWork,
                d.clock,
                d.publishing,
            ),
    ),
];
