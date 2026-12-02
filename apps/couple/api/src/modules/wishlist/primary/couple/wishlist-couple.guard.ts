import {
    type CanActivate,
    Injectable,
    type ExecutionContext as NestExecutionContext,
} from '@nestjs/common';
import { WishlistCoupleGuardService } from '@cocooning/couple-server-business-logic/wishlist';
import type { Request } from 'express';
import { readPartnerContext } from '../../../authentication';
import { attachExecutionContext } from './execution-context.request';

// Decision 0041: after the session guard, the partner's formed couple becomes the context of the wishlist; none answers 404.
@Injectable()
export class WishlistCoupleGuard implements CanActivate {
    constructor(
        private readonly wishlistCoupleGuardService: WishlistCoupleGuardService,
    ) {}

    async canActivate(context: NestExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest<Request>();
        attachExecutionContext(
            request,
            await this.wishlistCoupleGuardService.resolveExecutionContext(
                readPartnerContext(request),
            ),
        );
        return true;
    }
}
