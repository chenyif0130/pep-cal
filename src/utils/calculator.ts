import { AminoAcid } from "./aminoAcids";
export type MassType = "average" | "mono";

const WATER = { average: 18.0153, mono: 18.0106 };
const PROTON = { average: 1.00794, mono: 1.007825 };

export function calculate(
    arr: AminoAcid[],
    charge: number,
    massType: MassType
) {
    const sum = arr.reduce(
        (acc, aa) => acc + (massType === "average" ? aa.averageMass : aa.monoIsotopicMass),
        0
    );
    const total = sum + WATER[massType] + charge * PROTON[massType];
    const mz = total / charge;
    return { total, mz };
}