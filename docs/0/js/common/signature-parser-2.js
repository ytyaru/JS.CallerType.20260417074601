export class SignatureParser {
    static getEndOfArgs(s) {
        let depth = 0;
        let inString = null; // 現在どのクォートの中にいるか
        let isEscaped = false;

        const startIdx = s.indexOf('(');
        if (startIdx === -1) throw new SyntaxError("Opening parenthesis not found");

        for (let i = 0; i < s.length; i++) {
            const char = s[i];

            // 1. 文字列リテラルの中にいる場合
            if (inString) {
                if (isEscaped) {
                    isEscaped = false;
                    continue;
                }
                if (char === '\\') {
                    isEscaped = true;
                    continue;
                }
                if (char === inString) {
                    inString = null; // 開始時と同じ記号でのみ終了
                }
                continue;
            }

            // 2. 文字列リテラル外の場合
            if (char === '"' || char === "'" || char === "`") {
                inString = char;
                continue;
            }

            // 3. 括弧の深度判定
            if (char === '(') {
                depth++;
            } else if (char === ')') {
                depth--;
                if (depth === 0) return i;
            }
        }
        throw new SyntaxError("Unterminated argument list");
    }
}


