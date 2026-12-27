import {
    type GroceryLiveEvent,
    GroceryLiveEventTypeEnum,
} from '@cocooning/couple-contract/groceries';
import type {
    GroceryChange,
    GroceryList,
} from '@cocooning/couple-server-business-logic/groceries';

export type GroceryLiveViewer = {
    readonly coupleId: string;
    readonly userId: string;
    readonly list: GroceryList;
    readonly send: (event: GroceryLiveEvent) => void;
};

type Presence = ReadonlyMap<GroceryLiveViewer, boolean>;

const sameList = (left: GroceryLiveViewer, right: GroceryLiveViewer) =>
    left.coupleId === right.coupleId && left.list.equals(right.list);

// R10: the phones watching a list, kept in memory (one API instance, decision 0078). A change of a home goes to every
// phone of the couple watching that home, both partners included; of an aisle or a common product (list null) to every
// list of the couple (decision 0087).
export class GroceryLiveViewers {
    private viewers: ReadonlyArray<GroceryLiveViewer> = [];

    add(viewer: GroceryLiveViewer): void {
        this.changePresence(() => {
            this.viewers = [...this.viewers, viewer];
        }, viewer);
    }

    remove(viewer: GroceryLiveViewer): void {
        this.changePresence(() => {
            this.viewers = this.viewers.filter((other) => other !== viewer);
        }, null);
    }

    tell(change: GroceryChange): void {
        const event: GroceryLiveEvent = {
            type: GroceryLiveEventTypeEnum.CHANGED,
            productId: change.productId,
            actorId: change.actorId,
        };
        this.viewers
            .filter(({ coupleId }) => coupleId === change.coupleId)
            .filter(
                ({ list }) => change.list === null || list.equals(change.list),
            )
            .forEach((viewer) => viewer.send(event));
    }

    // R10: whether the other partner watches the same home, from his « Chez moi » or her « Chez mon âme sœur ».
    private partnerPresent(viewer: GroceryLiveViewer): boolean {
        return this.viewers.some(
            (other) =>
                sameList(viewer, other) && other.userId !== viewer.userId,
        );
    }

    // Sends the presence to the viewer who arrives, and to the others only when theirs changed.
    private changePresence(
        update: () => void,
        arriving: GroceryLiveViewer | null,
    ): void {
        const before: Presence = new Map(
            this.viewers.map((viewer) => [viewer, this.partnerPresent(viewer)]),
        );
        update();
        this.viewers
            .filter(
                (viewer) =>
                    viewer === arriving ||
                    before.get(viewer) !== this.partnerPresent(viewer),
            )
            .forEach((viewer) =>
                viewer.send({
                    type: GroceryLiveEventTypeEnum.PRESENCE,
                    partnerPresent: this.partnerPresent(viewer),
                }),
            );
    }
}
