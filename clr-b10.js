/**
 * clr-b10.js — Модуль для работы с цветом в системе Base-4096
 */
const clrB10 = (function() {
    // Используем глобальный алфавит symbols или генерируем его
    const alphabet = (typeof symbols !== 'undefined') ? symbols : (function() {
        const arr = [];
        const ranges = [[0x0030, 0x0039], [0x0041, 0x005A], [0x0061, 0x007A], [0x0410, 0x044F], [0x1401, 0x1676], [0x16A0, 0x16EA], [0x2200, 0x22FF], [0x2500, 0x257F], [0x2800, 0x28FF], [0x2C00, 0x2C2E], [0x2C30, 0x2C5E], [0xA000, 0xA48C], [0xAC00, 0xD7A3]];
        for (let r of ranges) { for (let i = r[0]; i <= r[1]; i++) { arr.push(String.fromCodePoint(i)); if (arr.length === 4096) return arr; } }
        return arr;
    })();

    const symMap = new Map(alphabet.map((s, i) => [s, i]));

    return {
        /** Конвертация Hex (#RRGGBB) в 2 символа B10 */
        fromHex: function(hex) {
            const colorInt = parseInt(hex.replace('#', ''), 16);
            if (isNaN(colorInt)) return alphabet[0] + alphabet[0];
            const s1 = (colorInt >> 12) & 0xFFF;
            const s2 = colorInt & 0xFFF;
            return alphabet[s1] + alphabet[s2];
        },

        /** Конвертация 2 символов B10 в Hex-строку */
        toHex: function(b10Str) {
            const chars = Array.from(b10Str);
            if (chars.length < 2) return '#000000';
            const s1 = symMap.get(chars[0]) || 0;
            const s2 = symMap.get(chars[1]) || 0;
            const colorInt = (s1 << 12) | s2;
            return '#' + colorInt.toString(16).padStart(6, '0').toUpperCase();
        },

        /** Получение CSS rgb() из 2 символов B10 */
        toRgb: function(b10Str) {
            const hex = this.toHex(b10Str);
            const r = parseInt(hex.slice(1, 3), 16);
            const g = parseInt(hex.slice(3, 5), 16);
            const b = parseInt(hex.slice(5, 7), 16);
            return `rgb(${r}, ${g}, ${b})`;
        }
    };
})();