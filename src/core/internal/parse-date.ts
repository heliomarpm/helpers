const ISO = /^(\d{4})[-/](\d{2})[-/](\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:[.,](\d{1,9}))?)?\s?(Z|[+-]\d{2}(?::?\d{2})?)?)?$/i;
const BR = /^(\d{2})\/(\d{2})\/(\d{4})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?)?$/;

export interface ParsedDate {
	date: Date;
	/** Offset escrito na string, em minutos (Z = 0). `null` quando a entrada não traz fuso. */
	offsetMinutes: number | null;
}

const isLeap = (year: number): boolean => (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;

const daysIn = (year: number, month: number): number => {
	if (month === 2) return isLeap(year) ? 29 : 28;
	return [4, 6, 9, 11].includes(month) ? 30 : 31;
};

function build(y: number, mo: number, d: number, h: number, mi: number, s: number, ms: number, tz?: string): ParsedDate | null {
	if (mo < 1 || mo > 12 || d < 1 || d > daysIn(y, mo) || h > 23 || mi > 59 || s > 59) return null;

	// Com Z/offset: instante absoluto
	if (tz !== undefined) {
		let offsetMinutes = 0;

		if (tz.toUpperCase() !== "Z") {
			const digits = tz.slice(1).replace(":", "");
			const offsetHours = Number(digits.slice(0, 2));
			const offsetMins = Number(digits.slice(2, 4) || "0");
			if (offsetHours > 23 || offsetMins > 59) return null;

			offsetMinutes = (tz[0] === "-" ? -1 : 1) * (offsetHours * 60 + offsetMins);
		}

		const utc = new Date(0);
		utc.setUTCFullYear(y, mo - 1, d); // evita o "ano 0-99 vira 19xx" do construtor
		utc.setUTCHours(h, mi, s, ms);
		return { date: new Date(utc.getTime() - offsetMinutes * 60_000), offsetMinutes };
	}

	// Sem offset: horário local. A base ao meio-dia evita cair numa lacuna de horário de verão
	const local = new Date(2000, 0, 1, 12);
	local.setFullYear(y, mo - 1, d);
	local.setHours(h, mi, s, ms);
	return { date: local, offsetMinutes: null };
}

/**
 * Como `parseDate`, mas informa também o offset escrito na string (quando houver).
 * Usado pelo `Format.date` para exibir a hora como foi escrita.
 */
export function parseDateInfo(input: unknown): ParsedDate | null {
	if (input instanceof Date) {
		return Number.isNaN(input.getTime()) ? null : { date: new Date(input.getTime()), offsetMinutes: null };
	}

	if (typeof input === "number") {
		const date = new Date(input);
		return Number.isNaN(date.getTime()) ? null : { date, offsetMinutes: null };
	}

	if (typeof input !== "string") return null;

	const raw = input.trim();

	const iso = ISO.exec(raw);
	if (iso) {
		const [, y, mo, d, h = "0", mi = "0", s = "0", frac = "", tz] = iso;
		return build(Number(y), Number(mo), Number(d), Number(h), Number(mi), Number(s), Number(frac.padEnd(3, "0").slice(0, 3)), tz);
	}

	const br = BR.exec(raw);
	if (br) {
		const [, d, mo, y, h = "0", mi = "0", s = "0"] = br;
		return build(Number(y), Number(mo), Number(d), Number(h), Number(mi), Number(s), 0);
	}

	// Formatos textuais ("Mar 2, 2025", Date#toString...) ficam a cargo do engine
	if (/[A-Za-z]/.test(raw) && /\d{4}/.test(raw)) {
		const date = new Date(raw);
		return Number.isNaN(date.getTime()) ? null : { date, offsetMinutes: null };
	}

	return null;
}

/**
 * Interpreta Date, timestamp ou string em uma regra única para toda a lib.
 * Retorna `null` quando a entrada não é uma data válida (nunca lança).
 *
 * - `Date`: mesmo instante (retorna uma cópia)
 * - `number`: timestamp em ms
 * - `YYYY-MM-DD` e `YYYY/MM/DD`: meia-noite no fuso local (não UTC)
 * - `YYYY-MM-DD[T ]HH:mm[:ss[.SSS]]`: horário local
 * - com `Z` ou offset (`-03:00`): instante absoluto
 * - `dd/MM/yyyy[ HH:mm[:ss]]`: horário local
 * - outros formatos: só aceitos se tiverem letras e um ano de 4 dígitos (ex.: `Date#toString()`)
 */
export function parseDate(input: unknown): Date | null {
	return parseDateInfo(input)?.date ?? null;
}
