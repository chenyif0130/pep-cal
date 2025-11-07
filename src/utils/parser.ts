import { AMINO_ACIDS, AminoAcid } from "./aminoAcids";

export type ParsedResult =
    | { success: true; arr: AminoAcid[] }
    | { success: false; type: 'illegal' | 'unknown' | 'mixed'; position: number; invalid: string };

const oneMap = new Map(AMINO_ACIDS.map(a => [a.oneLetterCode, a]));
const shortMap = new Map(AMINO_ACIDS.map(a => [a.shortName, a]));
const nameMap = new Map(AMINO_ACIDS.map(a => [a.name, a]));
const formulaMap = new Map(AMINO_ACIDS.map(a => [a.formula, a]));

/** 工具：判断是否全大写字母 */
const isAllUpper = (s: string) => /^[A-Z]+$/.test(s);

/** 单字母严格匹配 */
function tryOneStrict(s: string): ParsedResult {
    const arr: AminoAcid[] = [];
    for (let i = 0; i < s.length; i++) {
        const aa = oneMap.get(s[i]);
        if (!aa) return { success: false, type: 'illegal', position: i, invalid: s[i] };
        arr.push(aa);
    }
    return { success: true, arr };
}

/** 三字母严格匹配 */
function tryShortStrict(s: string): ParsedResult {
    if (s.length % 3 !== 0) return { success: false, type: 'mixed', position: 0, invalid: '' };
    const arr: AminoAcid[] = [];
    for (let i = 0; i < s.length; i += 3) {
        const chunk = s.slice(i, i + 3);
        const aa = shortMap.get(chunk);
        if (!aa) return { success: false, type: 'unknown', position: i, invalid: chunk };
        arr.push(aa);
    }
    return { success: true, arr };
}

/** 全称严格匹配 */
function tryNameStrict(s: string): ParsedResult {
    const arr: AminoAcid[] = [];
    let i = 0;
    while (i < s.length) {
        let hit: AminoAcid | undefined;
        for (const [name, aa] of nameMap) {
            if (s.startsWith(name, i)) { hit = aa; i += name.length; break; }
        }
        if (!hit) return { success: false, type: 'unknown', position: i, invalid: s.slice(i, i + 3) };
        arr.push(hit);
    }
    return { success: true, arr };
}

/** 分子式严格匹配 */
function tryFormulaStrict(s: string): ParsedResult {
    const arr: AminoAcid[] = [];
    let i = 0;
    while (i < s.length) {
        let hit: AminoAcid | undefined;
        for (const [formula, aa] of formulaMap) {
            if (s.startsWith(formula, i)) { hit = aa; i += formula.length; break; }
        }
        if (!hit) return { success: false, type: 'unknown', position: i, invalid: s.slice(i, i + 5) };
        arr.push(hit);
    }
    return { success: true, arr };
}

/** 主入口：按顺序严格匹配，失败立即返回具体错误 */
export function parseSequence(seq: string): ParsedResult {
    const s = seq.replace(/\s+/g, '');
    if (!s) return { success: false, type: 'unknown', position: 0, invalid: '' };

    if (isAllUpper(s)) return tryOneStrict(s);          // 单字母
    if (s.length % 3 === 0) {                           // 三字母
        const res = tryShortStrict(s);
        if (res.success) return res;
    }
    {                                                   // 全称
        const res = tryNameStrict(s);
        if (res.success) return res;
    }
    {                                                   // 分子式
        const res = tryFormulaStrict(s);
        if (res.success) return res;
    }

    // 若走到这里，说明混合或无法识别
    return { success: false, type: 'mixed', position: 0, invalid: '' };
}