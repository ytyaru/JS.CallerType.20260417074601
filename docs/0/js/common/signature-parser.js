export class SignatureParser {
    static getEndOfArgs(s) {
        let depth = 0;
        let inString = null;
        let isEscaped = false;

        for (let i = 0; i < s.length; i++) {
            const char = s[i];

            if (isEscaped) {
                isEscaped = false;
                continue;
            }

            if (inString) {
                if (char === '\\') isEscaped = true;
                else if (char === inString) inString = null;
                // 文字列内なら括弧は無視。continueは不要（else ifなので）
            } else {
                if (char === '"' || char === "'" || char === "`") {
                    inString = char;
                } else if (char === '(') {
                    depth++;
                } else if (char === ')') {
                    depth--;
                    if (depth === 0) return i;
                }
            }
        }
        throw new SyntaxError("Unterminated argument list");
    }
}


