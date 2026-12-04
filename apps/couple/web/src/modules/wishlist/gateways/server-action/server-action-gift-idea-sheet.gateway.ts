import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import type {
    GiftIdeaFormInput,
    WishFormInput,
} from '@cocooning/couple-client-business-logic/wishlist';
import type { WishLinkPreviewResponse } from '@cocooning/couple-contract/wishlist';
import { ok, type Result } from '@cocooning/shared-kernel/utils';
import { runServerAction } from '@/shared/application/server-action/run-server-action';
import type { CreatedGiftIdea } from '../../view-models/wish-sheet.view-model';
import { CardSheetGateway } from '../ports/card-sheet.gateway';
import { toPhotoForm } from './server-action-wish-sheet.gateway';

type CommandResult = Promise<Result<null, ApiError>>;

export type GiftIdeaSheetActions = {
    readonly create: (
        form: GiftIdeaFormInput,
    ) => Promise<Result<CreatedGiftIdea, ApiError>>;
    readonly edit: (
        giftIdeaId: string,
        form: GiftIdeaFormInput,
    ) => CommandResult;
    readonly uploadPhoto: (giftIdeaId: string, form: FormData) => CommandResult;
    readonly setPhotoFromLink: (
        giftIdeaId: string,
        imageUrl: string,
    ) => CommandResult;
    readonly removePhoto: (giftIdeaId: string) => CommandResult;
    readonly previewLink: (
        url: string,
    ) => Promise<Result<WishLinkPreviewResponse, ApiError>>;
};

const UNREACHABLE: ApiError = {
    code: ApiErrorCodeEnum.NETWORK_ERROR,
    message: 'Wishlist server action unreachable',
    backendCode: null,
};

// R14: the sheet of an idea writes through its own actions, which validate their input again (core-frontend.md rule
// 14); the form of the sheet keeps labelId null and the schema of an idea drops it. « Remplir » is the action of a wish.
export class ServerActionGiftIdeaSheetGateway extends CardSheetGateway {
    constructor(private readonly actions: GiftIdeaSheetActions) {
        super();
    }

    override async create(
        form: WishFormInput,
    ): Promise<Result<string, ApiError>> {
        const created = await runServerAction(
            () => this.actions.create(form),
            UNREACHABLE,
        );
        return created.success ? ok(created.value.giftIdeaId) : created;
    }

    override edit(giftIdeaId: string, form: WishFormInput): CommandResult {
        return runServerAction(
            () => this.actions.edit(giftIdeaId, form),
            UNREACHABLE,
        );
    }

    override uploadPhoto(giftIdeaId: string, photo: File): CommandResult {
        return runServerAction(
            () => this.actions.uploadPhoto(giftIdeaId, toPhotoForm(photo)),
            UNREACHABLE,
        );
    }

    override setPhotoFromLink(
        giftIdeaId: string,
        imageUrl: string,
    ): CommandResult {
        return runServerAction(
            () => this.actions.setPhotoFromLink(giftIdeaId, imageUrl),
            UNREACHABLE,
        );
    }

    override removePhoto(giftIdeaId: string): CommandResult {
        return runServerAction(
            () => this.actions.removePhoto(giftIdeaId),
            UNREACHABLE,
        );
    }

    override previewLink(url: string) {
        return runServerAction(
            () => this.actions.previewLink(url),
            UNREACHABLE,
        );
    }
}
