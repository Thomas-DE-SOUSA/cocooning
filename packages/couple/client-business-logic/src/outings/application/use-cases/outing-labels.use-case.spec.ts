import { LabelColorEnum } from '@cocooning/couple-shared-kernel/enums';
import { fail, ok } from '@cocooning/shared-kernel/utils';
import { ApiErrorCodeEnum } from '../../../shared/api-error';
import { FakeOutingLabelsGateway } from '../../../testing/fake-outing-labels.gateway';
import {
    AN_EXPO_OUTING_LABEL,
    AN_OUTING_LABEL_LIST,
} from '../../../testing/outings-fixtures';
import { CreateOutingLabelUseCase } from './create-outing-label.use-case';
import { CreateStarterOutingLabelsUseCase } from './create-starter-outing-labels.use-case';
import { DeleteOutingLabelUseCase } from './delete-outing-label.use-case';
import { EditOutingLabelUseCase } from './edit-outing-label.use-case';
import { ListOutingLabelsUseCase } from './list-outing-labels.use-case';

const LABEL_ID = AN_EXPO_OUTING_LABEL.outingLabelId;
const CONCERT = { name: 'Concert', color: LabelColorEnum.PLUM };
const IN_USE = {
    code: ApiErrorCodeEnum.CONFLICT,
    message: 'Outing label in use',
    backendCode: 'OUTING_LABEL_IN_USE',
};

describe('Feature: the date labels of the couple from the PWA (R7, R8)', () => {
    let gateway: FakeOutingLabelsGateway;

    beforeEach(() => {
        gateway = new FakeOutingLabelsGateway();
    });

    it('lists the labels, and asks for the starter ones', async () => {
        await expect(
            new ListOutingLabelsUseCase(gateway).execute(),
        ).resolves.toEqual(ok(AN_OUTING_LABEL_LIST));
        await expect(
            new CreateStarterOutingLabelsUseCase(gateway).execute(),
        ).resolves.toEqual(ok(AN_OUTING_LABEL_LIST));
        expect(gateway.calls).toEqual([
            { operation: 'list' },
            { operation: 'createStarter' },
        ]);
    });

    it('creates, edits and deletes a label', async () => {
        await expect(
            new CreateOutingLabelUseCase(gateway).execute(CONCERT),
        ).resolves.toEqual(ok({ ...AN_EXPO_OUTING_LABEL, ...CONCERT }));
        await new EditOutingLabelUseCase(gateway).execute(LABEL_ID, CONCERT);
        await expect(
            new DeleteOutingLabelUseCase(gateway).execute(LABEL_ID),
        ).resolves.toEqual(ok(null));
        expect(gateway.calls).toEqual([
            { operation: 'create', request: CONCERT },
            { operation: 'edit', outingLabelId: LABEL_ID, request: CONCERT },
            { operation: 'delete', outingLabelId: LABEL_ID },
        ]);
    });

    it('returns a label still on a date refused by the API unchanged (R8)', async () => {
        gateway.givenRefusal(IN_USE);
        await expect(
            new DeleteOutingLabelUseCase(gateway).execute(LABEL_ID),
        ).resolves.toEqual(fail(IN_USE));
    });
});
