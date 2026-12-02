import { LabelColorEnum } from '@cocooning/couple-shared-kernel/enums';
import { fail, ok } from '@cocooning/shared-kernel/utils';
import { ApiErrorCodeEnum } from '../../../shared/api-error';
import {
    A_WISH_LABEL,
    A_WISH_LABEL_LIST,
    FakeWishLabelsGateway,
} from '../../../testing/fake-wish-labels.gateway';
import { CreateWishLabelUseCase } from './create-wish-label.use-case';
import { DeleteWishLabelUseCase } from './delete-wish-label.use-case';
import { EditWishLabelUseCase } from './edit-wish-label.use-case';
import { ListWishLabelsUseCase } from './list-wish-labels.use-case';

const LABEL_ID = A_WISH_LABEL.wishLabelId;
const SPORT = { name: 'Sport', color: LabelColorEnum.ROSE };
const LIMIT_REACHED = {
    code: ApiErrorCodeEnum.CONFLICT,
    message: 'Wish label limit reached',
    backendCode: 'WISH_LABEL_LIMIT_REACHED',
};

describe('Feature: the wish labels of the couple from the PWA (R6)', () => {
    let gateway: FakeWishLabelsGateway;

    beforeEach(() => {
        gateway = new FakeWishLabelsGateway();
    });

    it('lists the labels of the couple', async () => {
        await expect(
            new ListWishLabelsUseCase(gateway).execute(),
        ).resolves.toEqual(ok(A_WISH_LABEL_LIST));
    });

    it('creates, edits and deletes a label', async () => {
        await expect(
            new CreateWishLabelUseCase(gateway).execute(SPORT),
        ).resolves.toEqual(ok({ ...A_WISH_LABEL, ...SPORT }));
        await new EditWishLabelUseCase(gateway).execute(LABEL_ID, SPORT);
        await expect(
            new DeleteWishLabelUseCase(gateway).execute(LABEL_ID),
        ).resolves.toEqual(ok(null));
        expect(gateway.calls).toEqual([
            { operation: 'create', request: SPORT },
            { operation: 'edit', wishLabelId: LABEL_ID, request: SPORT },
            { operation: 'delete', wishLabelId: LABEL_ID },
        ]);
    });

    it('returns the label past the limit refused by the API unchanged', async () => {
        gateway.givenRefusal(LIMIT_REACHED);
        await expect(
            new CreateWishLabelUseCase(gateway).execute(SPORT),
        ).resolves.toEqual(fail(LIMIT_REACHED));
    });
});
