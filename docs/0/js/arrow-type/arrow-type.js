const isFn = (v) => 'function'===typeof v
    , hasProto = (v) => !!v?.prototype
;
export class ArrowType {
    static some(v) {return this.#is(v,0)}
    static is(v) {return this.#is(v,-1)}
    static isAsync(v) {return this.#is(v,1)}
    static #is(v, isAsync=0) {// -1:存在しないべき, 0:どちらでもよい, 1:存在すべき
        if (!isFn(v) || hasProto(v)) return false;
        const s = this.#removeComment(this.#getCode(v));
        return !s.startsWith('function') && s.includes('=>') && this.#isAsync(s, isAsync);
    }
    static #isAsync(s, isAsync=0) {// -1:存在しないべき, 0:どちらでもよい, 1:存在すべき
        switch (isAsync) {
            case -1: return !s.startsWith('async');
            case  0: return true;
            case  1: return  s.startsWith('async');
            default: throw new Error(`isAsyncは-1,0,1のいずれかであるべきです。`);
        }
    }
    static #getCode(v) {return Function.prototype.toString.call(v)}
    static #removeComment(s) {return s.replace(/\/\*[\s\S]*?\*\/|([^\\:]|^)\/\/.*$/gm, '$1').trim();}
}
