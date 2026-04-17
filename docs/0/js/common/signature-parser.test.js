import { test, expect, describe } from "bun:test";
import {SignatureParser} from "./signature-parser.js";
describe("SignatureParser.getEndOfArgs", () => {
    test("基本形", () => {
        expect(SignatureParser.getEndOfArgs("function(a, b) {}")).toBe(13);
    });

    test("ネストした括弧（デフォルト値）", () => {
        expect(SignatureParser.getEndOfArgs("function(a = (1 + 2)) {}")).toBe(20);
    });

    test("文字列リテラル内の閉じ括弧を無視", () => {
        expect(SignatureParser.getEndOfArgs("function(a = ')') {}")).toBe(19);
    });

    test("エスケープされたクォートを含む文字列", () => {
        // function(a = " \" ) ") {}
        const code = 'function(a = " \\" ) ") {}';
        expect(SignatureParser.getEndOfArgs(code)).toBe(21);
    });

    test("テンプレートリテラル", () => {
        expect(SignatureParser.getEndOfArgs("function(a = `)`) {}")).toBe(19);
    });

    test("引数内にオブジェクトリテラル（中括弧）", () => {
        expect(SignatureParser.getEndOfArgs("function({a, b} = {}) {}")).toBe(20);
    });

    test("最悪のケース: 引数内にアロー関数", () => {
        const code = "function(callback = (x) => { return ')'; }) {}";
        expect(SignatureParser.getEndOfArgs(code)).toBe(42);
    });

    test("例外: 閉じ括弧が足りない", () => {
        expect(() => SignatureParser.getEndOfArgs("function(a")).toThrow();
    });
});


