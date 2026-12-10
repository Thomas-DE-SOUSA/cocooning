import type { PushDelivery } from '@cocooning/couple-server-business-logic/messaging';

// R10, R15, R17 (decision 0081): `{ kind, title, detail, path }`, encrypted end to end by Web Push, never logged
// (core.md rule 33). The service worker reads `kind`, and `title` for a task reminder: the shape stays readable by it.
export const pushPayloadOf = ({
    kind,
    title,
    detail,
    path,
}: PushDelivery): string => JSON.stringify({ kind, title, detail, path });

// The push service replaces a waiting notification of the same topic with the newer one: only the discreet ones,
// which say nothing but their kind, share it; a named thing or a task reminder is a notification of its own (R21 of agenda).
export const pushTopicOf = ({
    kind,
    title,
    detail,
}: PushDelivery): string | null =>
    title === null && detail === null ? kind : null;
