import type { Outing } from '../models/outing.aggregate';

// Decision 0071: the live dates with an address and no position, across couples. Read by the operating command
// alone, never by a route: the only read of the context not scoped by a coupleId (core.md rule 27); each date is then
// saved through OutingRepository, under its own coupleId.
export abstract class UnlocatedOutingRepository {
    abstract findAll(): Promise<ReadonlyArray<Outing>>;
}
