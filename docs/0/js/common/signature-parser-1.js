export class SignatureParser {
    /**
     * @param {string} s - コメント除去済みの関数ソース
     */
    static getEndOfArgs(s) {
        let depth = 0;
        let inString = null;
        let isEscaped = false;

        const startIdx = s.indexOf('(');
        if (startIdx === -1) throw new SyntaxError("Opening parenthesis not found");

        for (let i = 0; i < s.length; i++) {
            const char = s[i];

            // 1. 文字列リテラル外の処理
            if (!inString) {
                if (char === '"' || char === "'" || char === "`") {
                    inString = char;
                    continue;
                }
                if (char === '(') {
                    depth++;
                } else if (char === ')') {
                    depth--;
                    if (depth === 0) return i;
                }
            } 
            // 2. 文字列リテラル内の処理
            else {
                if (isEscaped) {
                    isEscaped = false;
                } else if (char === '\\') {
                    isEscaped = true;
                } else if (char === inString) {
                    inString = null;
                }
            }
        }
        throw new SyntaxError("Unterminated argument list");
    }
}

