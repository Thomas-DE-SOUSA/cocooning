import {
    CreateOutingLabelUseCase,
    CreateStarterOutingLabelsUseCase,
    DeleteOutingLabelUseCase,
    EditOutingLabelUseCase,
    ListOutingLabelsUseCase,
} from '@cocooning/couple-server-business-logic/outings';
import { outingsUseCase } from './outings-use-case.factory';

const labelMutation = <T>(
    token: new (
        ...args: ConstructorParameters<typeof EditOutingLabelUseCase>
    ) => T,
) =>
    outingsUseCase(
        token,
        (d) =>
            new token(
                d.labelRepository,
                d.labelPreconditions,
                d.clock,
                d.publishing,
            ),
    );

// The date labels shared by the couple (R7, R8).
export const LABEL_USE_CASES = [
    outingsUseCase(
        ListOutingLabelsUseCase,
        (d) => new ListOutingLabelsUseCase(d.labelRepository),
    ),
    labelMutation(CreateOutingLabelUseCase),
    labelMutation(EditOutingLabelUseCase),
    labelMutation(DeleteOutingLabelUseCase),
    outingsUseCase(
        CreateStarterOutingLabelsUseCase,
        (d) =>
            new CreateStarterOutingLabelsUseCase(
                d.labelRepository,
                d.starterLabels,
                d.clock,
                d.publishing,
            ),
    ),
];
