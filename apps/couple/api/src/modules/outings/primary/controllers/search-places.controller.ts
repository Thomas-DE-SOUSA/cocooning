import {
    Controller,
    Get,
    Query,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import {
    type PlaceSearchQueryRequest,
    PlaceSearchQueryRequestSchema,
    type PlaceSuggestionListResponse,
    PlaceSuggestionListResponseSchema,
} from '@cocooning/couple-contract/outings';
import { SearchPlacesUseCase } from '@cocooning/couple-server-business-logic/outings';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    ZodResponse,
    ZodValidationPipe,
} from '@cocooning/server-infrastructure/nest';
import { OutingsCoupleGuard } from '../couple';
import { toPlaceSuggestionListResponse } from '../mappers';

// R9: the places of OpenStreetMap matching the text typed; nothing is saved, the route still needs a formed couple.
@Controller()
@UseGuards(OutingsCoupleGuard)
export class SearchPlacesController {
    constructor(private readonly searchPlacesUseCase: SearchPlacesUseCase) {}

    @Get(ApiRouterEnum.OUTING_PLACE_SEARCH)
    @UseInterceptors(ZodResponse(PlaceSuggestionListResponseSchema))
    async handle(
        @Query(new ZodValidationPipe(PlaceSearchQueryRequestSchema))
        query: PlaceSearchQueryRequest,
    ): Promise<PlaceSuggestionListResponse> {
        return toPlaceSuggestionListResponse(
            await this.searchPlacesUseCase.execute(query),
        );
    }
}
