/// <reference types="vite/client" />

// Bootstrap ships no types, and we only use its offcanvas (imported from source so that Popper,
// which its other components need, isn't pulled in).
declare module 'bootstrap/js/src/offcanvas.js' {
    export default class Offcanvas {
        static getOrCreateInstance(element: Element): Offcanvas;
        toggle(relatedTarget?: Element): void;
        hide(): void;
        dispose(): void;
    }
}
