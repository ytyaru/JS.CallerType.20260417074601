import { isFn, hasProto } from "../common/common.js";
import { ArrowType } from "../arrow-type/arrow-type.js";
class MethodType {
    // prototypeを持たず、アローでもなく、かつ名前を持つ(function/async等を除いた)定義
    static some(v) {
        return isFn(v) && !hasProto(v) && this.#style(v) !== 'not-method';
    }

    static is(v) { return this.some(v) && this.#style(v) === 'sync'; }
    static isAsync(v) { return this.some(v) && this.#style(v) === 'async'; }
    static isGenerator(v) { return this.some(v) && this.#style(v) === 'gen'; }
    static isAsyncGenerator(v) { return this.some(v) && this.#style(v) === 'async-gen'; }

    static #style(v) {
        let s = Function.prototype.toString.call(v);
        s = this.#removeComment(s);

        // アロー関数や、[native code] (bound含む) を除外
        if (s.includes('=>') || s.includes('[native code]')) return 'not-method';
        if (s.startsWith('function')) return 'not-method';

        // メソッド定義パターンの判定
        if (s.startsWith('async *')) return 'async-gen';
        if (s.startsWith('async ')) return 'async';
        if (s.startsWith('*')) return 'gen';
        
        // 残ったものは identifier() { ... } の形式であると推測
        // ただし、単なる関数宣言との区別には isFn && !hasProto の合わせ技が必要
        return 'sync';
    }

    static #removeComment(s) { 
        return s.replace(/\/\*[\s\S]*?\*\/|([^\\:]|^)\/\/.*$/gm, '$1').trim(); 
    }
}

