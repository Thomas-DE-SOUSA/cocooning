// jsdom has no PointerEvent; without it a fired pointer event loses its coordinates. Imported by the specs that need it.
class PointerEventStub extends MouseEvent {
    readonly pointerId: number;
    readonly isPrimary: boolean;

    constructor(type: string, init: PointerEventInit = {}) {
        super(type, init);
        this.pointerId = init.pointerId ?? 0;
        this.isPrimary = init.isPrimary ?? true;
    }
}

globalThis.PointerEvent = PointerEventStub as typeof PointerEvent;
