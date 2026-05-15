/**
 * b10-full.js — Полная экосистема Base-4096 (Числа + Цвета)
 */
const b10Full = (function() {
    const BASE = 4096n;
    
    // Единый генератор алфавита для всех модулей
    const alphabet = (function() {
        const arr = [];
        const ranges = [
            [0x0030, 0x0039], [0x0041, 0x005A], [0x0061, 0x007A],
            [0x0410, 0x044F], [0x1401, 0x1676], [0x16A0, 0x16EA],
            [0x2200, 0x22FF], [0x2500, 0x257F], [0x2800, 0x28FF],
            [0x2C00, 0x2C2E], [0x2C30, 0x2C5E], [0xA000, 0xA48C],
            [0xAC00, 0xD7A3]
        ];
        for (let r of ranges) {
            for (let i = r[0]; i <= r[1]; i++) {
                arr.push(String.fromCodePoint(i));
                if (arr.length === 4096) return arr;
            }
        }
        return arr;
    })();

    const symMap = new Map(alphabet.map((s, i) => [s, i]));

    return {
        // Модуль для чисел
        num: {
            encode: function(num) {
                let [intPart, fracPart] = String(num).replace(',', '.').split('.');
                let resInt = "";
                let n = BigInt(intPart || 0);
                if (n === 0n) resInt = alphabet[0];
                while (n > 0n) {
                    resInt = alphabet[Number(n % BASE)] + resInt;
                    n = n / BASE;
                }
                let resFrac = "";
                if (fracPart) {
                    let f = parseFloat("0." + fracPart);
                    let limit = 4;
                    while (f > 1e-10 && resFrac.length < limit) {
                        f *= 4096;
                        let digit = Math.floor(f + 1e-10);
                        resFrac += alphabet[Math.min(digit, 4095)];
                        f -= digit;
                    }
                }
                return resFrac ? resInt + "." + resFrac : resInt;
            },
            decode: function(b10Str) {
                let [intPart, fracPart] = b10Str.split('.');
                let totalInt = 0n;
                for (let char of Array.from(intPart)) {
                    const val = symMap.get(char);
                    if (val === undefined) continue;
                    totalInt = totalInt * BASE + BigInt(val);
                }
                let result = totalInt.toString();
                if (fracPart) {
                    let fracVal = 0;
                    let divisor = 4096;
                    for (let char of Array.from(fracPart)) {
                        const val = symMap.get(char);
                        if (val === undefined) continue;
                        fracVal += val / divisor;
                        divisor *= 4096;
                    }
                    if (fracVal > 0) {
                        result += "." + fracVal.toFixed(10).split('.')[1].replace(/0+$/, '');
                    }
                }
                return result;
            }
        },
        // Модуль для цветов
        clr: {
            fromHex: function(hex) {
                const colorInt = parseInt(hex.replace('#', ''), 16);
                if (isNaN(colorInt)) return alphabet[0] + alphabet[0];
                const s1 = (colorInt >> 12) & 0xFFF;
                const s2 = colorInt & 0xFFF;
                return alphabet[s1] + alphabet[s2];
            },
            toHex: function(b10Str) {
                const chars = Array.from(b10Str);
                if (chars.length < 2) return '#000000';
                const s1 = symMap.get(chars[0]) || 0;
                const s2 = symMap.get(chars[1]) || 0;
                const colorInt = (s1 << 12) | s2;
                return '#' + colorInt.toString(16).padStart(6, '0').toUpperCase();
            },
            toRgb: function(b10Str) {
                const hex = this.toHex(b10Str);
                const r = parseInt(hex.slice(1, 3), 16);
                const g = parseInt(hex.slice(3, 5), 16);
                const b = parseInt(hex.slice(5, 7), 16);
                return [r, g, b];
            }
        }
    };
})();

// Экспорт для Node.js (NPM)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = b10Full;
}
