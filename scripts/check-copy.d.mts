export const systemWords: readonly (readonly [RegExp, string])[];
export function visibleText(path: string, source: string): { line: number; text: string }[];
export function copyProblems(text: string): string[];
