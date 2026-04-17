export class ClassLike {
    static is(v) {
        if (this.#isNotFn(v)) return false;
        const s = Function.prototype.toString.call(v);
        return this.#isNative(v, s) || this.#isSyntax(v, s);
    }
    static isSyntax(v) {
        if (this.#isNotFn(v)) return false;
        const s = Function.prototype.toString.call(v);
        return this.#isSyntax(v, s);
    }
    static isNative(v) {
        if (this.#isNotFn(v)) return false;
        const s = Function.prototype.toString.call(v);
        return this.#isNative(v, s);
    }
    static #isNotFn(v) { return typeof v !== 'function'; }
    static #isNative(v, s) {
        return s.includes('[native code]') && v.prototype !== undefined && !v.name.startsWith('bound ');
    }
    static #isSyntax(v, s) {
        const cleanStr = s
            .replace(/\/\*[\s\S]*?\*\//g, ' ')
            .replace(/\/\/.*/g, ' ')
            .trim();
        return /^class\b/.test(cleanStr);
    }
}
