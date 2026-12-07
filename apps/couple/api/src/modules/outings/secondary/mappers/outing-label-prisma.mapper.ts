import type { OutingLabel } from '@cocooning/couple-prisma/client';
import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import type { OutingLabelSnapshot } from '@cocooning/couple-server-business-logic/outings';
import {
    LabelColorEnum,
    OutingLabelKindEnum,
} from '@cocooning/couple-shared-kernel/enums';
import {
    toDeletedAtColumn,
    toEnumColumn,
    toMetadataSnapshot,
} from './outings-columns';

export type OutingLabelRow = OutingLabel;

export type OutingLabelStateColumns = {
    readonly name: string;
    readonly color: string;
    readonly updatedAt: Date;
    readonly deletedAt: Date | null;
};

const CORRUPTED = OutingsExceptionCodeEnum.OUTING_LABEL_DATA_CORRUPTED;

export function toOutingLabelSnapshot(
    raw: OutingLabelRow,
): OutingLabelSnapshot {
    return {
        id: raw.id,
        coupleId: raw.coupleId,
        ownerId: raw.ownerId,
        name: raw.name,
        color: toEnumColumn(raw.color, LabelColorEnum, 'LabelColor', CORRUPTED),
        kind: toEnumColumn(
            raw.kind,
            OutingLabelKindEnum,
            'OutingLabelKind',
            CORRUPTED,
        ),
        version: raw.version,
        metadata: toMetadataSnapshot(raw),
    };
}

// The columns an update may change: never the id, the couple, the creator, the kind, the creation date or the version.
export function toOutingLabelState(
    snapshot: OutingLabelSnapshot,
): OutingLabelStateColumns {
    return {
        name: snapshot.name,
        color: snapshot.color,
        updatedAt: new Date(snapshot.metadata.updatedAt),
        deletedAt: toDeletedAtColumn(snapshot.metadata.deletedAt),
    };
}

// A new label, whole, as created by the writer or the starter set.
export const toNewOutingLabelRow = (snapshot: OutingLabelSnapshot) => ({
    id: snapshot.id,
    coupleId: snapshot.coupleId,
    ownerId: snapshot.ownerId,
    kind: snapshot.kind,
    createdAt: new Date(snapshot.metadata.createdAt),
    version: 1,
    ...toOutingLabelState(snapshot),
});
