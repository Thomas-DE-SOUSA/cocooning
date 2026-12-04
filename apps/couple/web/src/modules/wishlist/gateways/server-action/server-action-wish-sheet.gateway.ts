import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import type {
    WishFormInput,
    WishLabelForm,
} from '@cocooning/couple-client-business-logic/wishlist';
import {
    WISH_PHOTO_FORM_FIELD,
    type WishLinkPreviewResponse,
} from '@cocooning/couple-contract/wishlist';
import { ok, type Result } from '@cocooning/shared-kernel/utils';
import { runServerAction } from '@/shared/application/server-action/run-server-action';
import type { WishLabelItem } from '../../view-models/wish-label.view-model';
import type { CreatedWish } from '../../view-models/wish-sheet.view-model';
import { WishSheetGateway } from '../ports/wish-sheet.gateway';

type CommandResult = Promise<Result<null, ApiError>>;

export type WishSheetActions = {
    readonly create: (
        form: WishFormInput,
    ) => Promise<Result<CreatedWish, ApiError>>;
    readonly edit: (wishId: string, form: WishFormInput) => CommandResult;
    readonly uploadPhoto: (wishId: string, form: FormData) => CommandResult;
    readonly setPhotoFromLink: (
        wishId: string,
        imageUrl: string,
    ) => CommandResult;
    readonly removePhoto: (wishId: string) => CommandResult;
    readonly previewLink: (
        url: string,
    ) => Promise<Result<WishLinkPreviewResponse, ApiError>>;
    readonly createLabel: (
        form: WishLabelForm,
    ) => Promise<Result<WishLabelItem, ApiError>>;
};

const UNREACHABLE: ApiError = {
    code: ApiErrorCodeEnum.NETWORK_ERROR,
    message: 'Wishlist server action unreachable',
    backendCode: null,
};

export const toPhotoForm = (photo: File): FormData => {
    const form = new FormData();
    form.append(WISH_PHOTO_FORM_FIELD, photo);
    return form;
};

// Each action validates its input again (core-frontend.md rule 14); the photo travels in a FormData (R2).
export class ServerActionWishSheetGateway extends WishSheetGateway {
    constructor(private readonly actions: WishSheetActions) {
        super();
    }

    override async create(
        form: WishFormInput,
    ): Promise<Result<string, ApiError>> {
        const created = await runServerAction(
            () => this.actions.create(form),
            UNREACHABLE,
        );
        return created.success ? ok(created.value.wishId) : created;
    }

    override edit(wishId: string, form: WishFormInput): CommandResult {
        return runServerAction(
            () => this.actions.edit(wishId, form),
            UNREACHABLE,
        );
    }

    override uploadPhoto(wishId: string, photo: File): CommandResult {
        return runServerAction(
            () => this.actions.uploadPhoto(wishId, toPhotoForm(photo)),
            UNREACHABLE,
        );
    }

    override setPhotoFromLink(wishId: string, imageUrl: string): CommandResult {
        return runServerAction(
            () => this.actions.setPhotoFromLink(wishId, imageUrl),
            UNREACHABLE,
        );
    }

    override removePhoto(wishId: string): CommandResult {
        return runServerAction(
            () => this.actions.removePhoto(wishId),
            UNREACHABLE,
        );
    }

    override previewLink(url: string) {
        return runServerAction(
            () => this.actions.previewLink(url),
            UNREACHABLE,
        );
    }

    override createLabel(form: WishLabelForm) {
        return runServerAction(
            () => this.actions.createLabel(form),
            UNREACHABLE,
        );
    }
}
