import { expect, test, describe } from "bun:test";
import { ClassLike } from "./class-type.js";
describe("単体試験ClassLike", () => {
    describe("isNative()", () => {
        describe("true", () => {
            test("Date", () => expect(ClassLike.isNative(Date)).toBe(true));
            test("String", () => expect(ClassLike.isNative(String)).toBe(true));
            test("Boolean", () => expect(ClassLike.isNative(Boolean)).toBe(true));
            test("Map", () => expect(ClassLike.isNative(Map)).toBe(true));
        });
        describe("false", () => {
            describe("非関数", () => {
                test("null", () => expect(ClassLike.isNative(null)).toBe(false));
                test("Object", () => expect(ClassLike.isNative({})).toBe(false));
            });
            describe("関数", () => {
                describe("[native code]", () => {
                    describe("prototype", () => {
                        test("bound: Date.bind(null)", () => {
                            expect(ClassLike.isNative(Date.bind(null))).toBe(false);
                        });
                    });
                    describe("!prototype", () => {
                        test("非bound: Array.prototype.map", () => {
                            expect(ClassLike.isNative([1].map)).toBe(false);
                        });
                    });
                });
                describe("![native code]", () => {
                    describe("prototype", () => {
                        test("function(){}", () => {
                            expect(ClassLike.isNative(function() {})).toBe(false);
                        });
                    });
                    describe("!prototype", () => {
                        test("アロー関数", () => {
                            expect(ClassLike.isNative(() => {})).toBe(false);
                        });
                        test("メソッド", () => {
                            class C {m(){}}
                            expect(ClassLike.isNative((new C()).m)).toBe(false);
                        });
                    });
                });
            });
        });
    });
    describe("isSyntax()", () => {
        describe("true", () => {
            
            describe("Literal表記", () => {
                test("最小構成: class {}", () => expect(ClassLike.isSyntax(class {})).toBe(true));
                test("名前あり: class A {}", () => expect(ClassLike.isSyntax(class A {})).toBe(true));
                
                describe("コメント・改行の徹底検証 (過去のバグ修正確認)", () => {
                    test("JSDoc風: /** doc */ class B { /** method */ }", () => {
                        /** doc */
                        class B { /** method */ constructor() {} }
                        expect(ClassLike.isSyntax(B)).toBe(true);
                    });
                    test("複雑な複数行・ファイル先頭コメント", () => {
                        /* ファイルコメント
                         */
                        // クラスコメント
                        class C {
                            // コメント
                            /* メソッドコメント
                             */
                        }
                        expect(ClassLike.isSyntax(C)).toBe(true);
                    });
                    test("インラインコメントの極致: /**/class/**/MyClass{/**/}", () => {
                        const D = /*a*/class/*b*/MyClass{/*c*/};
                        expect(ClassLike.isSyntax(D)).toBe(true);
                    });
                    test("匿名クラスとインラインコメント: /**/class/**/{/**/}", () => {
                        const E = /*a*/class/*b*/{/*c*/};
                        expect(ClassLike.isSyntax(E)).toBe(true);
                    });
                    test("クラス名と{}の間にコメント: class/**/ MyClass{}", () => {
                        class/**/ MyClass{}
                        expect(ClassLike.isSyntax(MyClass)).toBe(true);
                    });
                    test("前置コメントに行コメントが含まれるケース: // 前置\\nclass A {}", () => {
                        // 前置コメント
                        class A { constructor() {} }
                        expect(ClassLike.isSyntax(A)).toBe(true);
                    });
                });
            });
            describe("new Function() 動的生成", () => {
                test("ASI回避済み: return class A {} // post \\n", () => {
                    const dynamic = new Function("return class A {} // post \n")();
                    expect(ClassLike.isSyntax(dynamic)).toBe(true);
                });
                test("インラインコメント", () => {
                    const dynamic = new Function("return /*a*/class/*b*/{}")();
                    expect(ClassLike.isSyntax(dynamic)).toBe(true);
                });
                test("関数内に 'class A {}' 文字列を持つクラス (誤検知しないことの裏返し)", () => {
                    const dynamic = new Function('return class Fake { constructor() { this.s = "class A {}"; } }')();
                    expect(ClassLike.isSyntax(dynamic)).toBe(true);
                });
                test("ASI(自動セミコロン挿入)によりfalseになる複数行: return // \\nclass A {}", () => {
                    // これはASIによりundefinedが返却される（ASI(自動セミコロン挿入)return等の直後に改行があれば勝手にセミコロンが挿入される）
                    const dynamic = new Function(`return // 前置コメント
class A {}
// 後置コメント`)();
                    expect(ClassLike.isSyntax(dynamic)).toBe(false);
                });
                test("ASI(自動セミコロン挿入)でも改行前に括弧をつければtrueになる複数行: return (// \\nclass A {}", () => {
                    // これはASIによりundefinedが返却される（ASI(自動セミコロン挿入)return等の直後に改行があれば勝手にセミコロンが挿入される）
                    const dynamic = new Function(`return (// 前置コメント
class A {}
// 後置コメント
)`)();
                    expect(ClassLike.isSyntax(dynamic)).toBe(true);
                });
            });
        });
        describe("false", () => {
            describe("非関数", () => {
                test("文字列: 'class A {}'", () => expect(ClassLike.isSyntax("class A {}")).toBe(false));
                test("isNative() が真を返す値: String", () => expect(ClassLike.isSyntax(String)).toBe(false));
                test("isNative() が真を返す値: Boolean", () => expect(ClassLike.isSyntax(Boolean)).toBe(false));
            });
            describe("関数", () => {
                test("ES5形式の関数: function() {}", () => expect(ClassLike.isSyntax(function() {})).toBe(false));
                test("アロー関数: () => {}", () => expect(ClassLike.isSyntax(() => {})).toBe(false));
                test("メソッド定義: {m(){}}.m", () => expect(ClassLike.isSyntax({m(){}}.m)).toBe(false));
                test("関数内に 'class A {}' 文字列を持つだけの普通の関数", () => {
                    const fn = function a() { const s = "class A {}"; };
                    expect(ClassLike.isSyntax(fn)).toBe(false);
                });
                test("Boundされたクラス: (class {}).bind(null)", () => {
                    expect(ClassLike.isSyntax((class {}).bind(null))).toBe(false);
                });
            });
            describe("偽装 (Fake toString)", () => {
                test("toStringを偽装したオブジェクト", () => {
                    const fake = { toString: () => "class A {}" };
                    expect(ClassLike.isSyntax(fake)).toBe(false);
                });
                test("toStringを偽装した関数", () => {
                    const fn = function() {};
                    fn.toString = () => "class A {}";
                    expect(ClassLike.isSyntax(fn)).toBe(false);
                });
            });
        });
    });
    describe("is()", () => {
        describe("true", () => {
            test("isNative(Date)=true: Date", () => expect(ClassLike.is(Date)).toBe(true));
            test("isSyntax(class {})=true: class{} ", () => expect(ClassLike.is(class {})).toBe(true));
        });
        describe("false", () => {
            test("アロー関数", () => expect(ClassLike.is(() => {})).toBe(false));
            test("メソッド定義", () => expect(ClassLike.is({m(){}}.m)).toBe(false));
            test("通常の function", () => expect(ClassLike.is(function(){})).toBe(false));
            test("bound された関数", () => expect(ClassLike.is((function(){}).bind(null))).toBe(false));
        });
    });
});
