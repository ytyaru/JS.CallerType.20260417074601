export class SignatureParser {
    /**
     * @param {string} s - コメント除去済みの関数ソース
     */
    static getEndOfArgs(s) {
        let depth = 0;
        let inString = null; // " ' `
        let isEscaped = false;

        // 引数の開始 '(' を見つけるところからスタート
        const startIdx = s.indexOf('(');
        if (startIdx === -1) throw new SyntaxError("Opening parenthesis not found");

        for (let i = startIdx; i < s.length; i++) {
            const char = s[i];

            // 1. エスケープ処理（最優先）
            if (isEscaped) {
                isEscaped = false;
                continue;
            }
            if (char === '\\') {
                isEscaped = true;
                continue;
            }

            // 2. 文字列リテラル処理
            if (inString) {
                if (char === inString) inString = null;
                continue;
            }
            if (char === '"' || char === "'" || char === "`") {
                inString = char;
                continue;
            }

            // 3. 括弧の深度カウント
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
