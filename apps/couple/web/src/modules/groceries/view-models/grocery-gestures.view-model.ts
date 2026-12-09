import type { GroceryLiveViewer } from '../presenters/grocery-live-change.presenter';

// What this phone remembers of its own gestures, so that the live signal of each one is not taken for the other's
// (R10): its partner id once learnt, the products it just changed, the commands on their way.
export type GroceryGestures = {
    readonly viewer: () => GroceryLiveViewer;
    readonly learn: (viewerId: string) => void;
    readonly remember: (productId: string) => void;
    readonly whileActing: <T>(work: () => Promise<T>) => Promise<T>;
};
