/**
 * num-b10.js — Модуль для конвертации чисел и дробей в Base-4096
 */
const numB10 = (function() {
    const BASE = 4096n;
    const alphabet = (typeof symbols !== 'undefined') ? symbols : (function() {
        const arr = [];
        const ranges = [[0x0030, 0x0039], [0x0041, 0x005A], [0x0061, 0x007A], [0x0410, 0x044F], [0x1401, 0x1676], [0x16A0, 0x16EA], [0x2200, 0x22FF], [0x2500, 0x257F], [0x2800, 0x28FF], [0x2C00, 0x2C2E], [0x2C30, 0x2C5E], [0xA000, 0xA48C], [0xAC00, 0xD7A3]];
        for (let r of ranges) { for (let i = r[0]; i <= r[1]; i++) { arr.push(String.fromCodePoint(i)); if (arr.length === 4096) return arr; } }
        return arr;
    })();

    return {
        /** Десятичное число (строка или число) -> B10 строка */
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
                let limit = 4; // Точность как в оригинале
                while (f > 1e-10 && resFrac.length < limit) {
                    f *= 4096;
                    let digit = Math.floor(f + 1e-10);
                    resFrac += alphabet[Math.min(digit, 4095)];
                    f -= digit;
                }
            }
            return resFrac ? resInt + "." + resFrac : resInt;
        },

        /** B10 строка -> Десятичное число (строка) */
        decode: function(b10Str) {
            let [intPart, fracPart] = b10Str.split('.');
            let totalInt = 0n;
            
            for (let char of Array.from(intPart)) {
                const val = alphabet.indexOf(char);
                if (val === -1) continue;
                totalInt = totalInt * BASE + BigInt(val);
            }

            let result = totalInt.toString();
            if (fracPart) {
                let fracVal = 0;
                let divisor = 4096;
                for (let char of Array.from(fracPart)) {
                    const val = alphabet.indexOf(char);
                    if (val === -1) continue;
                    fracVal += val / divisor;
                    divisor *= 4096;
                }
                if (fracVal > 0) {
                    result += "." + fracVal.toFixed(10).split('.')[1].replace(/0+$/, '');
                }
            }
            return result;
        }
    };
})();