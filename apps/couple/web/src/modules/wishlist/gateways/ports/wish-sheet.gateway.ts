import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { WishLabelForm } from '@cocooning/couple-client-business-logic/wishlist';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { WishLabelItem } from '../../view-models/wish-label.view-model';
import { CardSheetGateway } from './card-sheet.gateway';

// The wish sheet writes like any card sheet, and creates a new label from it (R6).
export abstract class WishSheetGateway extends CardSheetGateway {
    abstract createLabel(
        form: WishLabelForm,
    ): Promise<Result<WishLabelItem, ApiError>>;
}
