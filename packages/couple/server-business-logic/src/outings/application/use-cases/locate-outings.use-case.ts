import type { UnlocatedOutingRepository } from '../../domain/ports/unlocated-outing.repository';
import type {
    OutingsLocationReport,
    UnlocatedOutingsService,
} from '../services/unlocated-outings.service';

// R15, decision 0071: run once by the operating command locate-outings, for no partner: the dates created before the
// lookup at save get their position. Idempotent: a date located is no longer read.
export class LocateOutingsUseCase {
    constructor(
        private readonly unlocatedOutingRepository: UnlocatedOutingRepository,
        private readonly unlocatedOutingsService: UnlocatedOutingsService,
    ) {}

    async execute(): Promise<OutingsLocationReport> {
        const outings = await this.unlocatedOutingRepository.findAll();
        return this.unlocatedOutingsService.locateEach(outings);
    }
}
