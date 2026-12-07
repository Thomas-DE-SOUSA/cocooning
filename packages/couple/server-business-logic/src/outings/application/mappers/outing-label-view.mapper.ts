import type {
    LabelColor,
    OutingLabelKind,
} from '@cocooning/couple-shared-kernel/enums';
import type { OutingLabel } from '../../domain/models/outing-label.aggregate';

export type OutingLabelView = {
    readonly outingLabelId: string;
    readonly name: string;
    readonly color: LabelColor;
    readonly kind: OutingLabelKind;
    readonly updatedAt: Date;
};

export const toOutingLabelView = (label: OutingLabel): OutingLabelView => {
    const { id, name, color, kind } = label.toSnapshot();
    return { outingLabelId: id, name, color, kind, updatedAt: label.updatedAt };
};

export const toOutingLabelViews = (
    labels: ReadonlyArray<OutingLabel>,
): ReadonlyArray<OutingLabelView> => labels.map(toOutingLabelView);
