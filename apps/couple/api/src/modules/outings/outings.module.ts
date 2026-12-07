import { Module } from '@nestjs/common';
import { OutingsServiceModule } from './outings-service.module';
import { OutingsCoupleGuard } from './primary/couple';
import {
    CreateOutingController,
    CreateOutingLabelController,
    CreateStarterOutingLabelsController,
    DeleteOutingController,
    DeleteOutingLabelController,
    EditOutingController,
    EditOutingLabelController,
    EditOutingMemoryController,
    GetOutingController,
    ListOutingLabelsController,
    ListOutingMemoriesController,
    ListPlannedOutingsController,
    MakeOutingPrivateController,
    MarkOutingDoneController,
    RevisitOutingController,
    SearchPlacesController,
    ShareOutingController,
} from './primary/controllers';

@Module({
    imports: [OutingsServiceModule],
    controllers: [
        ListPlannedOutingsController,
        ListOutingMemoriesController,
        CreateOutingController,
        GetOutingController,
        EditOutingController,
        DeleteOutingController,
        ShareOutingController,
        MakeOutingPrivateController,
        MarkOutingDoneController,
        RevisitOutingController,
        EditOutingMemoryController,
        ListOutingLabelsController,
        CreateOutingLabelController,
        CreateStarterOutingLabelsController,
        EditOutingLabelController,
        DeleteOutingLabelController,
        SearchPlacesController,
    ],
    providers: [OutingsCoupleGuard],
})
export class OutingsModule {}
