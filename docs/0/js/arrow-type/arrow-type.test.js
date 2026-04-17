import { describe, test, expect } from "bun:test";
import { ArrowType } from "./arrow-type.js";
// テストデータC,c
class C {
    static M() {}
    static AM() {}
    static get G() {}
    m() {}
    async am() {}
    get g() {}
}
const c = new C();
describe('単体テスト: class ArrowType', ()=>{
    describe('static', ()=>{
        describe('is(v)', ()=>{
            describe('正常', ()=>{
                describe('true', ()=>{
                    describe('最小', ()=>{
                        test('()=>{}', ()=>{
                            expect(ArrowType.is(()=>{})).toBe(true);
                        });
                        test('v=>v', ()=>{
                            expect(ArrowType.is(v=>v)).toBe(true);
                        });
                        test('(v)=>{}', ()=>{
                            expect(ArrowType.is((v)=>{})).toBe(true);
                        });
                        test('v=>{return v}', ()=>{
                            expect(ArrowType.is(v=>{return v})).toBe(true);
                        });
                    });
                    describe('コメント混入', ()=>{
                        describe('単行', ()=>{
                            test('/**/v/**/=>/**/v/**/', ()=>{
                                expect(ArrowType.is(/**/v/**/=>/**/v/**/)).toBe(true);
                            });
                        });
                        describe('多行', ()=>{//  =>とその前までは改行を入れたらSyntaxErrorになる
                            test('/**/v/**/=>\\n/**/v/**/', ()=>{
                                const arrow = /**/v/**/=>
                                    /**/v/**/;
                                expect(ArrowType.is(arrow)).toBe(true);
                            });
                            test('/**/(a//,\\nb//)/**/=>\/na+b', ()=>{
                                const arrow = /**/(
                                    a,  // 引数a
                                    b   // 引数b
                                    ) /*戻り値*/ =>
                                    a+b;
                                expect(ArrowType.is(arrow)).toBe(true);
                            });
                        });
                    });
                });
                describe('false', ()=>{
                    describe('非関数', ()=>{
                        test('number: 1', ()=>{
                            expect(ArrowType.is(1)).toBe(false);
                        });
                        test(`string: 'function(){}'`, ()=>{
                            expect(ArrowType.is('function(){}')).toBe(false);
                        });
                    });
                    describe('関数', ()=>{
                        describe('function()', ()=>{
                            test('function()', ()=>{
                                expect(ArrowType.is(function(){})).toBe(false);
                            });
                            test('function(){return "=>"}', ()=>{
                                expect(ArrowType.is(function(){return "=>"})).toBe(false);
                            });
                            test('/**/ function(){return "=>"}', ()=>{
                                expect(ArrowType.is(/**/ function(){return "=>"})).toBe(false);
                            });
                            test('/*\\n*/\\nfunction f(){return "=>"}', ()=>{
                                /*
                                */
                                function f(){return "=>"}
                                expect(ArrowType.is(f)).toBe(false);
                            });
                        });
                        describe('クラス(コンストラクタ関数)', ()=>{
                            test('class構文: class{}', ()=>{
                                expect(ArrowType.is(C)).toBe(false);
                            });
                            test(`Native code: Date`, ()=>{
                                expect(ArrowType.is(Date)).toBe(false);
                            });
                        });
                        describe('メソッド', ()=>{
                            test('インスタンス: class{m(){}}', ()=>{
                                expect(ArrowType.is(c.m)).toBe(false);
                            });
                            test('クラス: class{static M(){}}', ()=>{
                                expect(ArrowType.is(C.M)).toBe(false);
                            });
                        });
                        describe('ディスクリプタ: 親objが無いと判定不能(JS言語仕様の限界)', ()=>{
                            test.skip('ゲッター: class{get g(){}} 返却値なので意味なし', ()=>{
                                expect(ArrowType.is(c.g)).toBe(false);
                            });
                            test.skip('ゲッター: class{static get G(){}} 返却値なので意味なし', ()=>{
                                expect(ArrowType.is(C.G)).toBe(false);
                            });
                            test.skip('ゲッター関数そのものの判定', () => {
                                const desc = Object.getOwnPropertyDescriptor(C.prototype, 'g');
                                const getterFn = desc.get; // これで関数実体を取得
                                expect(ArrowType.is(getterFn)).toBe(false); 
                            });
                            test.skip('アロー関数で定義されたゲッター関数そのものの判定', () => {
                                const o = {}
                                Object.defineProperty(o, 'g', {get:()=>1});
                                const desc = Object.getOwnPropertyDescriptor(o, 'g');
                                const getterFn = desc.get; // これで関数実体を取得
                                expect(ArrowType.is(getterFn)).toBe(false); 
                            });
                        });
                        describe('bound関数', ()=>{
                            test('(()=>{}).bind(null)', ()=>{
                                expect(ArrowType.is((()=>{}).bind(null))).toBe(false);
                            });
                        });
                        describe('async', ()=>{
                            describe('最小', ()=>{
                                test('async()=>{}', ()=>{
                                    expect(ArrowType.is(async()=>{})).toBe(false);
                                });
                                test('async(v)=>v', ()=>{
                                    expect(ArrowType.is(async(v)=>v)).toBe(false);
                                });
                                test('async(v)=>{}', ()=>{
                                    expect(ArrowType.is(async()=>{})).toBe(false);
                                });
                                test('async(v)=>{return v}', ()=>{
                                    expect(ArrowType.is(async(v)=>{return v})).toBe(false);
                                });
                            });
                        });
                    });
                });
            });
            describe('異常', ()=>{
                // 外部から例外発生させる術はないはず。
            });
        });
        describe('isArray(v)', ()=>{
            describe('正常', ()=>{
                describe('true', ()=>{
                    describe('最小', ()=>{
                        test('async()=>{}', ()=>{
                            expect(ArrowType.isAsync(async()=>{})).toBe(true);
                        });
                        test('async(v)=>v', ()=>{
                            expect(ArrowType.isAsync(async(v)=>v)).toBe(true);
                        });
                        test('async(v)=>{}', ()=>{
                            expect(ArrowType.isAsync(async()=>{})).toBe(true);
                        });
                        test('async(v)=>{return v}', ()=>{
                            expect(ArrowType.isAsync(async(v)=>{return v})).toBe(true);
                        });
                    });
                    describe('コメント混入', ()=>{
                        describe('単行', ()=>{
                            test('/**/async(v)/**/=>/**/v/**/', ()=>{
                                expect(ArrowType.isAsync(/**/async(v)/**/=>/**/v/**/)).toBe(true);
                            });
                        });
                        describe('多行', ()=>{//  =>とその前までは改行を入れたらSyntaxErrorになる
                            test('/**/async/**/(v)/**/=>\\n/**/v/**/', ()=>{
                                const arrow = /**/async/**/(v)/**/=>
                                    /**/v/**/;
                                expect(ArrowType.isAsync(arrow)).toBe(true);
                            });
                            test('/**/async/**/(a//,\\nb//)/**/=>\/na+b', ()=>{
                                const arrow = /**/async/**/(
                                    a,  // 引数a
                                    b   // 引数b
                                    ) /*戻り値*/ =>
                                    a+b;
                                expect(ArrowType.isAsync(arrow)).toBe(true);
                            });
                        });
                    });
                });
                describe('false', ()=>{
                    describe('非関数', ()=>{
                        test('number: 1', ()=>{
                            expect(ArrowType.isAsync(1)).toBe(false);
                        });
                        test(`string: 'function(){}'`, ()=>{
                            expect(ArrowType.isAsync('function(){}')).toBe(false);
                        });
                        test(`string: 'async function(){}'`, ()=>{
                            expect(ArrowType.isAsync('async function(){}')).toBe(false);
                        });
                    });
                    describe('関数', ()=>{
                        describe('function()', ()=>{
                            test('function()', ()=>{
                                expect(ArrowType.isAsync(function(){})).toBe(false);
                            });
                            test('function(){return "=>"}', ()=>{
                                expect(ArrowType.isAsync(function(){return "=>"})).toBe(false);
                            });
                            test('/**/ function(){return "=>"}', ()=>{
                                expect(ArrowType.isAsync(/**/ function(){return "=>"})).toBe(false);
                            });
                            test('/*\\n*/\\nfunction f(){return "=>"}', ()=>{
                                /*
                                */
                                function f(){return "=>"}
                                expect(ArrowType.isAsync(f)).toBe(false);
                            });
                        });
                        describe('クラス(コンストラクタ関数)', ()=>{
                            test('class構文: class{}', ()=>{
                                expect(ArrowType.isAsync(C)).toBe(false);
                            });
                            test(`Native code: Date`, ()=>{
                                expect(ArrowType.isAsync(Date)).toBe(false);
                            });
                        });
                        describe('メソッド', ()=>{
                            test('インスタンス: class{m(){}}', ()=>{
                                expect(ArrowType.isAsync(c.m)).toBe(false);
                            });
                            test('クラス: class{static M(){}}', ()=>{
                                expect(ArrowType.isAsync(C.M)).toBe(false);
                            });
                            test('インスタンス: class{async am(){}}', ()=>{
                                expect(ArrowType.isAsync(c.am)).toBe(false);
                            });
                            test('クラス: class{static async AM(){}}', ()=>{
                                expect(ArrowType.isAsync(C.AM)).toBe(false);
                            });
                        });
                        describe('ディスクリプタ', ()=>{
                            describe('返却値が対象なのでテストの意義なし(JS言語仕様)', ()=>{
                                test.skip('ゲッター: class{get g(){}} ', ()=>{
                                    expect(ArrowType.isAsync(c.g)).toBe(false);
                                });
                                test.skip('ゲッター: class{static get G(){}}', ()=>{
                                    expect(ArrowType.isAsync(C.G)).toBe(false);
                                });
                            });
                            describe('親objが無いと判定不能(JS言語仕様の限界)', ()=>{
                                test.skip('ゲッター関数そのものの判定', () => {
                                    const desc = Object.getOwnPropertyDescriptor(C.prototype, 'g');
                                    const getterFn = desc.get; // これで関数実体を取得
                                    expect(ArrowType.isAsync(getterFn)).toBe(false); 
                                });
                                test.skip('アロー関数で定義されたゲッター関数そのものの判定', () => {
                                    const o = {}
                                    Object.defineProperty(o, 'g', {get:()=>1});
                                    const desc = Object.getOwnPropertyDescriptor(o, 'g');
                                    const getterFn = desc.get; // これで関数実体を取得
                                    expect(ArrowType.isAsync(getterFn)).toBe(false); 
                                });
                            });
                        });
                        describe('bound関数', ()=>{
                            test('(()=>{}).bind(null)', ()=>{
                                expect(ArrowType.isAsync((()=>{}).bind(null))).toBe(false);
                            });
                            test('(async()=>{}).bind(null)', ()=>{
                                expect(ArrowType.isAsync((async()=>{}).bind(null))).toBe(false);
                            });
                        });
                        describe('sync', ()=>{
                            test('()=>{}', ()=>{
                                expect(ArrowType.isAsync(()=>{})).toBe(false);
                            });
                            test('v=>v', ()=>{
                                expect(ArrowType.isAsync(v=>v)).toBe(false);
                            });
                            test('(v)=>{}', ()=>{
                                expect(ArrowType.isAsync((v)=>{})).toBe(false);
                            });
                            test('v=>{return v}', ()=>{
                                expect(ArrowType.isAsync(v=>{return v})).toBe(false);
                            });
                        });
                    });
                });
            });
            describe('異常', ()=>{
                // 外部から例外発生させる術はないはず。
            });
        });
        describe('some(v)', ()=>{
            describe('正常', ()=>{
                describe('true', ()=>{
                    describe('sync', ()=>{
                        describe('最小', ()=>{
                            test('()=>{}', ()=>{
                                expect(ArrowType.some(()=>{})).toBe(true);
                            });
                            test('v=>v', ()=>{
                                expect(ArrowType.some(v=>v)).toBe(true);
                            });
                            test('(v)=>{}', ()=>{
                                expect(ArrowType.some((v)=>{})).toBe(true);
                            });
                            test('v=>{return v}', ()=>{
                                expect(ArrowType.some(v=>{return v})).toBe(true);
                            });
                        });
                        describe('コメント混入', ()=>{
                            describe('単行', ()=>{
                                test('/**/v/**/=>/**/v/**/', ()=>{
                                    expect(ArrowType.some(/**/v/**/=>/**/v/**/)).toBe(true);
                                });
                            });
                            describe('多行', ()=>{//  =>とその前までは改行を入れたらSyntaxErrorになる
                                test('/**/v/**/=>\\n/**/v/**/', ()=>{
                                    const arrow = /**/v/**/=>
                                        /**/v/**/;
                                    expect(ArrowType.some(arrow)).toBe(true);
                                });
                                test('/**/(a//,\\nb//)/**/=>\/na+b', ()=>{
                                    const arrow = /**/(
                                        a,  // 引数a
                                        b   // 引数b
                                        ) /*戻り値*/ =>
                                        a+b;
                                    expect(ArrowType.some(arrow)).toBe(true);
                                });
                            });
                        });
                    });
                    describe('async', ()=>{
                        describe('最小', ()=>{
                            test('async()=>{}', ()=>{
                                expect(ArrowType.some(async()=>{})).toBe(true);
                            });
                            test('async(v)=>v', ()=>{
                                expect(ArrowType.some(async(v)=>v)).toBe(true);
                            });
                            test('async(v)=>{}', ()=>{
                                expect(ArrowType.some(async()=>{})).toBe(true);
                            });
                            test('async(v)=>{return v}', ()=>{
                                expect(ArrowType.some(async(v)=>{return v})).toBe(true);
                            });
                        });
                        describe('コメント混入', ()=>{
                            describe('単行', ()=>{
                                test('/**/async(v)/**/=>/**/v/**/', ()=>{
                                    expect(ArrowType.some(/**/async(v)/**/=>/**/v/**/)).toBe(true);
                                });
                            });
                            describe('多行', ()=>{//  =>とその前までは改行を入れたらSyntaxErrorになる
                                test('/**/async/**/(v)/**/=>\\n/**/v/**/', ()=>{
                                    const arrow = /**/async/**/(v)/**/=>
                                        /**/v/**/;
                                    expect(ArrowType.some(arrow)).toBe(true);
                                });
                                test('/**/async/**/(a//,\\nb//)/**/=>\/na+b', ()=>{
                                    const arrow = /**/async/**/(
                                        a,  // 引数a
                                        b   // 引数b
                                        ) /*戻り値*/ =>
                                        a+b;
                                    expect(ArrowType.some(arrow)).toBe(true);
                                });
                            });
                        });
                    });
                });
                describe('false', ()=>{
                    describe('sync', ()=>{
                        describe('非関数', ()=>{
                            test('number: 1', ()=>{
                                expect(ArrowType.some(1)).toBe(false);
                            });
                            test(`string: 'function(){}'`, ()=>{
                                expect(ArrowType.some('function(){}')).toBe(false);
                            });
                        });
                        describe('関数', ()=>{
                            describe('function()', ()=>{// 通常の関数は prototype を持つため false
                                test('function()', ()=>{
                                    expect(ArrowType.some(function(){})).toBe(false);
                                });
                                test('function(){return "=>"}', ()=>{
                                    expect(ArrowType.some(function(){return "=>"})).toBe(false);
                                });
                                test('/**/ function(){return "=>"}', ()=>{
                                    expect(ArrowType.some(/**/ function(){return "=>"})).toBe(false);
                                });
                                test('/*\\n*/\\nfunction f(){return "=>"}', ()=>{
                                    /*
                                    */
                                    function f(){return "=>"}
                                    expect(ArrowType.some(f)).toBe(false);
                                });
                                test('内部にコメントアウトされたアロー関数がある', ()=>{
                                    const fake = function() {
                                        // const dummy = () => {};
                                    };
                                    expect(ArrowType.some(fake)).toBe(false);
                                });
                                test('内部にアロー関数がある', ()=>{
                                    const fake = function() {
                                        const dummy = () => {};
                                    };
                                    expect(ArrowType.some(fake)).toBe(false);
                                });
                            });
                            describe('クラス(コンストラクタ関数)', ()=>{
                                test('class構文: class{}', ()=>{
                                    expect(ArrowType.some(C)).toBe(false);
                                });
                                test(`Native code: Date`, ()=>{
                                    expect(ArrowType.some(Date)).toBe(false);
                                });
                            });
                            describe('メソッド', ()=>{
                                test('インスタンス: class{m(){}}', ()=>{
                                    expect(ArrowType.some(c.m)).toBe(false);
                                });
                                test('クラス: class{static M(){}}', ()=>{
                                    expect(ArrowType.some(C.M)).toBe(false);
                                });
                            });
                            describe('ディスクリプタ: 親objが無いと判定不能(JS言語仕様の限界)', ()=>{
                                // ゲッターそのまま参照してもreturn値が返却されるだけで関数じゃないから無意味
                                test.skip('ゲッター: class{get g(){}}', ()=>{
                                    expect(ArrowType.some(c.g)).toBe(false);
                                });
                                test.skip('ゲッター: class{static get G(){}}', ()=>{
                                    expect(ArrowType.some(C.G)).toBe(false);
                                });
                                test.skip('ゲッター関数そのものの判定', () => {
                                    const desc = Object.getOwnPropertyDescriptor(C.prototype, 'g');
                                    const getterFn = desc.get; // これで関数実体を取得
                                    expect(ArrowType.some(getterFn)).toBe(false); 
                                });
                                test.skip('アロー関数で定義されたゲッター関数そのものの判定', () => {
                                    const o = {}
                                    Object.defineProperty(o, 'g', {get:()=>1});
                                    const desc = Object.getOwnPropertyDescriptor(o, 'g');
                                    const getterFn = desc.get; // これで関数実体を取得
                                    expect(ArrowType.some(getterFn)).toBe(false); 
                                });
                            });
                            describe('bound関数', ()=>{
                                test('(()=>{}).bind(null)', ()=>{
                                    expect(ArrowType.some((()=>{}).bind(null))).toBe(false);
                                });
                            });
                        });
                    });
                });
            });
            describe('異常', ()=>{
                // 外部から例外発生させる術はないはず。
            });
        });
    });
});
