import { ClassLike } from "../lib/class-type/class-type.js";
const isFn = (v) => 'function'===typeof v
    , hasProto = (v) => !!v?.prototype
;
export class CallerType {
    static some(v) {return this.#isFn(v) && !ClassType.some(v)}
    static someFunction() {}
    static isFunction() {}
    static isAsyncFunction() {}
    static isGeneratorFunction() {}
    static isAsyncGeneratorFunction() {}
    static someArrow() {}
    static isArrow() {}
    static isAsyncArrow() {}
    static someMethod() {}
    static isMethod() {}
    static isAsyncMethod() {}
    static isGeneratorMethod() {}
    static isAsyncGeneratorMethod() {}
    static someNative() {}
    static isNativeBound() {}
    static isNativeNotBound() {}
    static #isFn(v) {return 'function'===typeof v}
}
class FunctionType {
    static some(v) {return isFn(v) && !ClassType.some(v)}
    static is(v) {return this.some(v) && !this.isAsync(v) && !this.isGenerator(v) && !this.isAsyncGenerator(v)}
    static isAsync(v) {return v instanceof this.Async}
    static isGenerator(v) {return v instanceof this.Generator}
    static isAsyncGenerator(v) {return v instanceof this.AsyncGenerator}
    static get Async() {return this.#Async}
    static get Generator() {return this.#Generator}
    static get AsyncGenerator() {return this.#AsyncGenerator}
    static #Async = (async()=>{}).constructor;
    static #Generator = (function*(){yield undefined;}).constructor;
    static #AsyncGenerator = (async function*(){yield undefined;}).constructor;
}
class ArrowType {
    static some(v) {return isFn(v) && !hasProto(v) && this.#style(v)}
    static is(v) {}
    static isAsync(v) {}
    static #style(v) {
        const s = Function.prototype.toString.call(v);
        return s.includes('=>') && !str.startsWith('function');
    }
}
class MethodType {
    static some(v) {return isFn(v) && !ClassType.some(v) && !ArrowType.some(v)}
    static is(v) {return this.some(v) && !this.isAsync(v) && !this.isGenerator(v) && !this.isAsyncGenerator(v)}
    static isAsync(v) {return v instanceof this.Async}
    static isGenerator(v) {return v instanceof this.Generator}
    static isAsyncGenerator(v) {return v instanceof this.AsyncGenerator}
}
class NativeType {

}

