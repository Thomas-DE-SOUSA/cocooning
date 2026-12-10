import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { NotificationCategory } from '@cocooning/couple-shared-kernel/enums';
import { useCallback, useState } from 'react';
import type { NotificationPreferenceCommandGateway } from '../gateways/ports/notification-preference-command.gateway';
import type {
    NotificationPreferenceRow,
    NotificationPreferenceSwitch,
} from '../view-models/notification-preferences.view-model';

type Options = {
    readonly rows: readonly NotificationPreferenceRow[];
    readonly gateway: NotificationPreferenceCommandGateway;
    readonly onFailed: (error: ApiError) => void;
};

type Switched = Partial<Record<NotificationCategory, boolean>>;

const without = (
    pending: ReadonlySet<NotificationCategory>,
    category: NotificationCategory,
): ReadonlySet<NotificationCategory> =>
    new Set([...pending].filter((each) => each !== category));

// R18: a switch flips at once, then the API is told; a refusal puts it back and says why.
export function useNotificationPreferences({
    rows,
    gateway,
    onFailed,
}: Options) {
    const [switched, setSwitched] = useState<Switched>({});
    const [pending, setPending] = useState<ReadonlySet<NotificationCategory>>(
        () => new Set(),
    );

    const toggle = useCallback(
        async (category: NotificationCategory, enabled: boolean) => {
            if (pending.has(category)) return;
            setSwitched((current) => ({ ...current, [category]: enabled }));
            setPending((current) => new Set([...current, category]));
            const result = await gateway.set(category, enabled);
            setPending((current) => without(current, category));
            if (result.success) return;
            setSwitched((current) => ({ ...current, [category]: !enabled }));
            onFailed(result.error);
        },
        [gateway, onFailed, pending],
    );

    const switches: readonly NotificationPreferenceSwitch[] = rows.map(
        (row) => ({
            ...row,
            enabled: switched[row.category] ?? row.enabled,
            isPending: pending.has(row.category),
        }),
    );
    return { switches, toggle };
}
