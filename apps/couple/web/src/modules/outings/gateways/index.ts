import { outingsLabelCreateAction } from '../actions/outings-label-create.action';
import { outingsLabelDeleteAction } from '../actions/outings-label-delete.action';
import { outingsLabelEditAction } from '../actions/outings-label-edit.action';
import { outingsMemoryPhotoUploadAction } from '../actions/outings-memory-photo-upload.action';
import { outingsOutingCreateAction } from '../actions/outings-outing-create.action';
import { outingsOutingDeleteAction } from '../actions/outings-outing-delete.action';
import { outingsOutingDoneAction } from '../actions/outings-outing-done.action';
import { outingsOutingEditAction } from '../actions/outings-outing-edit.action';
import { outingsOutingLinkPreviewAction } from '../actions/outings-outing-link-preview.action';
import { outingsOutingMakePrivateAction } from '../actions/outings-outing-make-private.action';
import { outingsOutingPhotoFromLinkAction } from '../actions/outings-outing-photo-from-link.action';
import { outingsOutingPhotoRemoveAction } from '../actions/outings-outing-photo-remove.action';
import { outingsOutingPhotoUploadAction } from '../actions/outings-outing-photo-upload.action';
import { outingsOutingRevisitAction } from '../actions/outings-outing-revisit.action';
import { outingsOutingShareAction } from '../actions/outings-outing-share.action';
import { outingsPlaceSearchAction } from '../actions/outings-place-search.action';
import { BrowserAroundMeExplanationGateway } from './browser/browser-around-me-explanation.gateway';
import { BrowserPhonePositionGateway } from './browser/browser-phone-position.gateway';
import type { AroundMeExplanationGateway } from './ports/around-me-explanation.gateway';
import type { OutingCommandGateway } from './ports/outing-command.gateway';
import type { OutingLabelGateway } from './ports/outing-label.gateway';
import type { OutingSheetGateway } from './ports/outing-sheet.gateway';
import type { PhonePositionGateway } from './ports/phone-position.gateway';
import type { PlaceSearchGateway } from './ports/place-search.gateway';
import { ServerActionOutingCommandGateway } from './server-action/server-action-outing-command.gateway';
import { ServerActionOutingLabelGateway } from './server-action/server-action-outing-label.gateway';
import { ServerActionOutingSheetGateway } from './server-action/server-action-outing-sheet.gateway';
import { ServerActionPlaceSearchGateway } from './server-action/server-action-place-search.gateway';

export const outingSheetGateway: OutingSheetGateway =
    new ServerActionOutingSheetGateway({
        create: outingsOutingCreateAction,
        edit: outingsOutingEditAction,
        share: outingsOutingShareAction,
        makePrivate: outingsOutingMakePrivateAction,
        uploadPhoto: outingsOutingPhotoUploadAction,
        setPhotoFromLink: outingsOutingPhotoFromLinkAction,
        removePhoto: outingsOutingPhotoRemoveAction,
        previewLink: outingsOutingLinkPreviewAction,
    });

export const outingCommandGateway: OutingCommandGateway =
    new ServerActionOutingCommandGateway({
        delete: outingsOutingDeleteAction,
        revisit: outingsOutingRevisitAction,
        markDone: outingsOutingDoneAction,
        uploadMemoryPhoto: outingsMemoryPhotoUploadAction,
    });

export const outingLabelGateway: OutingLabelGateway =
    new ServerActionOutingLabelGateway({
        create: outingsLabelCreateAction,
        edit: outingsLabelEditAction,
        delete: outingsLabelDeleteAction,
    });

export const placeSearchGateway: PlaceSearchGateway =
    new ServerActionPlaceSearchGateway(outingsPlaceSearchAction);

export const phonePositionGateway: PhonePositionGateway =
    new BrowserPhonePositionGateway();

export const aroundMeExplanationGateway: AroundMeExplanationGateway =
    new BrowserAroundMeExplanationGateway();
