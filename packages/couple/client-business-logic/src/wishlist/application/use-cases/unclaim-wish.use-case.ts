import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { WishClaimsGateway } from '../../domain/ports/wish-claims.gateway';

// R7: « Je ne m'en occupe plus ».
export class UnclaimWishUseCase {
    constructor(private readonly wishClaimsGateway: WishClaimsGateway) {}

    execute(wishId: string): Promise<Result<null, ApiError>> {
        return this.wishClaimsGateway.unclaim(wishId);
    }
}
