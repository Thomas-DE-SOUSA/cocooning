import {
    type CanActivate,
    Injectable,
    type ExecutionContext as NestExecutionContext,
} from '@nestjs/common';
import { GroceriesCoupleGuardService } from '@cocooning/couple-server-business-logic/groceries';
import type { Request } from 'express';
import { readPartnerContext } from '../../../authentication';
import { attachExecutionContext } from './execution-context.request';

// Decision 0041: after the session guard, the partner's formed couple becomes the context of the groceries; none answers 404.
@Injectable()
export class GroceriesCoupleGuard implements CanActivate {
    constructor(
        private readonly groceriesCoupleGuardService: GroceriesCoupleGuardService,
    ) {}

    async canActivate(context: NestExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest<Request>();
        attachExecutionContext(
            request,
            await this.groceriesCoupleGuardService.resolveExecutionContext(
                readPartnerContext(request),
            ),
        );
        return true;
    }
}
