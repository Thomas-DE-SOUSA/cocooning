import type { ApiError } from './api-error';

export type ApiRefusalContext = Readonly<Record<string, string | number>>;

// An ApiError that keeps the context the API sent with its refusal; any other failure has none.
export type ApiRefusal = ApiError & {
    readonly context: ApiRefusalContext | null;
};
