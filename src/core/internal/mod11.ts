export const CPF_WEIGHTS_1 = [10, 9, 8, 7, 6, 5, 4, 3, 2];
export const CPF_WEIGHTS_2 = [11, 10, 9, 8, 7, 6, 5, 4, 3, 2];
export const CNPJ_WEIGHTS_1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
export const CNPJ_WEIGHTS_2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

/** Dígito verificador módulo 11 (CPF e CNPJ). */
export function mod11(values: readonly number[], weights: readonly number[]): number {
	const sum = values.reduce((acc, value, i) => acc + value * weights[i], 0);
	const mod = sum % 11;
	return mod < 2 ? 0 : 11 - mod;
}
