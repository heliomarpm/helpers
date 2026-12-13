import { parseDate } from "./internal/parse-date";

/**
 * Operating System Enums
 *
 * @category Types
 */
export enum eOS {
	Windows = "win32",
	Linux = "linux",
	MacOS = "darwin",
}

/**
 * Processor Architecture Enums
 *
 * @category Types
 */
export enum eArchitecture {
	x86 = "ia32",
	x64 = "x64",
	Arm = "arm",
	Arm64 = "arm64",
}

const _EMAIL_REGEX = /^[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,63}$/;

const _proc = (): { platform?: string; arch?: string } | undefined => (globalThis as { process?: { platform?: string; arch?: string } }).process;

/**
 * Platform - utilities to check the operating system and processor architecture.
 * Fora do Node (ex.: browser) todos os valores retornam `false`.
 *
 * @example
 * ```ts
 * import { Is } from '@heliomarpm/helpers';
 * Is.platform.windowsOS; // true | false
 * Is.platform.arch_x64; // true | false
 * ```
 */
const _platform = {
	/** Verifies that it's running on the Windows OS. */
	get windowsOS(): boolean {
		return _proc()?.platform === eOS.Windows;
	},
	/** Verifies that it's running on the Linux OS. */
	get linuxOS(): boolean {
		return _proc()?.platform === eOS.Linux;
	},
	/** Verifies that it's running on the Mac OS. */
	get macOS(): boolean {
		return _proc()?.platform === eOS.MacOS;
	},
	/** Check if the processor architecture is ia32. */
	get arch_x86(): boolean {
		return _proc()?.arch === eArchitecture.x86;
	},
	/** Check if the processor architecture is x64. */
	get arch_x64(): boolean {
		return _proc()?.arch === eArchitecture.x64;
	},
	/** Check if the processor architecture is arm. */
	get arch_Arm(): boolean {
		return _proc()?.arch === eArchitecture.Arm;
	},
	/** Check if the processor architecture is arm64. */
	get arch_Arm64(): boolean {
		return _proc()?.arch === eArchitecture.Arm64;
	},
};

/**
 * Is - A collection of type-checking and validation utilities.
 *
 * @category Core
 * @class
 * @author Heliomar P. Marques <https://navto.me/heliomarpm>*
 */
export const Is = {
	/**
	 * Plarform - A collection of utilities to check the operating system and processor architecture.
	 *
	 * @example
	 * ```ts
	 * import { Is } from '@heliomarpm/helpers';
	 * console.log(Is.platform.windowsOS); // Output: true or false
	 * console.log(Is.platform.linuxOS);   // Output: true or false
	 * console.log(Is.platform.macOS);     // Output: true or false
	 * console.log(Is.platform.arch_x86);  // Output: true or false
	 * console.log(Is.platform.arch_x64);  // Output: true or false
	 * console.log(Is.platform.arch_Arm);  // Output: true or false
	 * console.log(Is.platform.arch_Arm64); // Output: true or false
	 * ```
	 *
	 * @category Is.platform
	 * @namespace plataform
	 */
	platform: _platform,

	/**
	 * Validates a given value as a CPF (Brazilian National Register of Individuals).
	 *
	 * @param value - The value to be validated as a CPF.
	 * @returns `true` if the input value is a valid CPF, `false` otherwise.
	 *
	 * @example
	 * ```ts
	 * Is.cpf("12345678909") // Output: true
	 * ```
	 *
	 * @category Is.cpf
	 */
	cpf(value: string): boolean {
		// Verifica se o CPF contém apenas números, pontos ou traços
		//if (!/^[\d.-]+$/.test(value)) return false;
		if (!/^\d{11}$|^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(value)) return false;

		const cpf = String(value).replace(/\D/g, "");

		if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) return false;

		const calcDV = (base: number): number => {
			const sum = cpf
				.slice(0, base)
				.split("")
				.reduce((acc, value, index) => acc + Number.parseInt(value, 10) * (base + 1 - index), 0);
			return ((sum * 10) % 11) % 10;
		};

		return calcDV(9) === Number.parseInt(cpf[9], 10) && calcDV(10) === Number.parseInt(cpf[10], 10);
	},

	/**
	 * Validates a given value as a CNPJ (Brazilian National Corporate Registration Number).
	 *
	 * Supports the numeric format and the alphanumeric format (in effect since 2026-07-01).
	 * Both use the same algorithm: each character is worth `charCode - 48`, so '0'-'9'
	 * are 0-9 and 'A' is 17. The first 12 positions accept letters and digits;
	 * the last 2 (check digits) are always numeric. Masked input is accepted.
	 *
	 * @param value - The value to be validated as a CNPJ.
	 * @returns `true` if the input value is a valid CNPJ, `false` otherwise.
	 *
	 * @example
	 * ```ts
	 * Is.cnpj("12.345.678/0001-95"); // true
	 * Is.cnpj("12345678000195"); // true
	 * Is.cnpj("12.ABC.345/01DE-35"); // true
	 * Is.cnpj("12ABC34501DE35"); // true
	 * Is.cnpj("12ABC34501DE99"); // false
	 * ```
	 *
	 * @category Is.cnpj
	 */
	cnpj(value: string): boolean {
		if (typeof value !== "string") return false;

		const plain = /^[A-Z0-9]{12}\d{2}$/i;
		const masked = /^[A-Z0-9]{2}\.[A-Z0-9]{3}\.[A-Z0-9]{3}\/[A-Z0-9]{4}-\d{2}$/i;

		if (!plain.test(value) && !masked.test(value)) return false;

		const sanitized = value.replace(/[./-]/g, "").toUpperCase();

		// Sequência de dígitos repetidos (ex.: 00000000000000) é inválida
		if (/^(\d)\1{13}$/.test(sanitized)) return false;

		const digits = Array.from(sanitized, (char) => char.charCodeAt(0) - 48);

		const calcDV = (length: 12 | 13): number => {
			const weights = length === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
			const sum = weights.reduce((acc, weight, i) => acc + digits[i] * weight, 0);
			const mod = sum % 11;
			return mod < 2 ? 0 : 11 - mod;
		};

		return calcDV(12) === digits[12] && calcDV(13) === digits[13];
	},

	/**
	 * Verifies if the given value is a valid number.
	 * A valid number is either a number primitive or a string that can be parsed to a number.
	 * @param value The value to be verified.
	 * @returns {boolean} `true` if the value is a valid number, `false` otherwise.
	 *
	 * @example
	 * ```ts
	 * Is.numeric('123'); //output: true
	 * Is.numeric('123.45'); //output: true
	 * Is.numeric('abc'); //output: false
	 * Is.numeric(NaN); //output: false
	 * Is.numeric(3); //output: true
	 * ```
	 *
	 * @category Is.numeric
	 */
	numeric(value: unknown): boolean {
		if (typeof value === "number") return Number.isFinite(value);
		return typeof value === "string" && value.trim() !== "" && Number.isFinite(Number(value));
	},

	/**
	 * Verifies if two values are deeply equal.
	 *
	 * Compares primitives, arrays, plain objects, Date, RegExp, Map and Set by content.
	 * Values of different types or prototypes are never equal (e.g. `[]` vs `{}`).
	 * Handles circular references.
	 *
	 * @param left The first value to be compared.
	 * @param right The second value to be compared.
	 * @param ignoreOrder If `true`, ignores the order of elements in arrays (at any depth).
	 * Object keys, Map entries and Set values are always order-insensitive.
	 * @returns {boolean} `true` if the values are equal, `false` otherwise.
	 *
	 * @example
	 * ```ts
	 * Is.equals({ a: 1, b: 2 }, { b: 2, a: 1 }); // true
	 * Is.equals([1, 2, 3], [3, 2, 1], true); // true
	 * Is.equals([1, 2, 3], [3, 2, 1]); // false
	 * Is.equals({ a: 1, b: 2 }, { a: 1, b: 3 }); // false
	 * Is.equals([], {}); // false
	 * Is.equals(new Set([1]), new Set([2])); // false
	 * ```
	 *
	 * @category Is.equals
	 */
	equals<T, U>(left: T, right: U, ignoreOrder = false): boolean {
		// Pares em comparação no momento: detecta referências circulares
		const inProgress = new WeakMap<object, object>();

		const hasOwn = (obj: object, key: string): boolean => Object.hasOwn(obj, key);

		const sameUnordered = (a: unknown[], b: unknown[]): boolean => {
			if (a.length !== b.length) return false;

			const pool = [...b];
			return a.every((av) => {
				const idx = pool.findIndex((bv) => equal(av, bv));
				if (idx === -1) return false;
				pool.splice(idx, 1);
				return true;
			});
		};

		const equal = (a: unknown, b: unknown): boolean => {
			if (Object.is(a, b)) return true;
			if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
			if (Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) return false;

			if (a instanceof Date) return a.getTime() === (b as Date).getTime();
			if (a instanceof RegExp) return a.toString() === (b as RegExp).toString();

			const previous = inProgress.get(a);
			if (previous === b) return true; // ciclo: já estamos comparando este par
			inProgress.set(a, b);

			try {
				if (Array.isArray(a)) {
					const arrB = b as unknown[];
					if (a.length !== arrB.length) return false;
					return ignoreOrder ? sameUnordered(a, arrB) : a.every((value, i) => equal(value, arrB[i]));
				}

				if (a instanceof Set) {
					return sameUnordered([...a], [...(b as Set<unknown>)]);
				}

				if (a instanceof Map) {
					const mapB = b as Map<unknown, unknown>;
					if (a.size !== mapB.size) return false;
					for (const [key, value] of a) {
						if (!mapB.has(key) || !equal(value, mapB.get(key))) return false;
					}
					return true;
				}

				const objA = a as Record<string, unknown>;
				const objB = b as Record<string, unknown>;
				const keysA = Object.keys(objA);
				if (keysA.length !== Object.keys(objB).length) return false;

				return keysA.every((key) => hasOwn(objB, key) && equal(objA[key], objB[key]));
			} finally {
				// Restaura o estado anterior: referências compartilhadas não são ciclos
				if (previous === undefined) inProgress.delete(a);
				else inProgress.set(a, previous);
			}
		};

		return equal(left, right);
	},

	/**
	 * Determines if the given value is a valid date.
	 * Converts string or number types to Date objects for validation.
	 *
	 * @param value The value to be checked. Can be a Date object, a string, or a number.
	 * @returns {boolean} `true` if the value is a valid date, `false` otherwise.
	 *
	 * @example
	 * ```ts
	 * Is.date('2022-01-01'); //output: true
	 * Is.date(new Date()); //output: true
	 * Is.date('invalid date'); //output: false
	 * Is.date(1633046400000); //output: true
	 * ```
	 *
	 * @category Is.date
	 */
	date(value: unknown): boolean {
		// if (value instanceof Date) return !Number.isNaN(value.getTime());
		// if (typeof value === "string" || typeof value === "number") return !Number.isNaN(new Date(value).getTime());
		// return false;
		return parseDate(value) !== null;
	},

	/**
	 * Verifies if the given value is null, undefined, an empty string, or an empty object/array.
	 * @param value The value to be verified.
	 * @returns {boolean} `true` if the value is null, undefined, an empty string, or an empty object/array, `false` otherwise.
	 *
	 * @example
	 * ```ts
	 * Is.nullOrEmpty(''); // true
	 * Is.nullOrEmpty('  '); // true
	 * Is.nullOrEmpty(null); // true
	 * Is.nullOrEmpty([]); // true
	 * Is.nullOrEmpty({}); // true
	 * Is.nullOrEmpty(new Set()); // true
	 * Is.nullOrEmpty(0); // false
	 * Is.nullOrEmpty(false); // false
	 * Is.nullOrEmpty(new Date()); // false
	 * ```
	 *
	 * @category Is.nullOrEmpty
	 */
	nullOrEmpty(value: unknown): boolean {
		if (value === null || value === undefined) return true;
		if (typeof value === "string") return value.trim() === "";
		if (Array.isArray(value)) return value.length === 0;
		if (value instanceof Set || value instanceof Map) return value.size === 0;

		if (typeof value === "object") {
			const proto = Object.getPrototypeOf(value);
			const isPlain = proto === Object.prototype || proto === null;
			return isPlain && Object.keys(value).length === 0;
		}

		return false; // number (inclusive 0 e NaN), boolean, bigint, function, symbol
	},

	/**
	 * Verifies if the given value is a valid object.
	 * @param value The value to be verified.
	 * @returns {boolean} `true` if the value is a valid object, `false` otherwise.
	 *
	 * @example
	 * ```ts
	 * Is.object({ a: 1 }); //output: true
	 * Is.object({}); //output: true
	 * Is.object([]); //output: false
	 * Is.object([{a:1}]); //output: false
	 * Is.object(null); //output: false
	 * Is.object(undefined); //output: false
	 * ```
	 *
	 * @category Is.object
	 */
	object(value: unknown): value is Record<string, unknown> {
		return Boolean(value) && typeof value === "object" && !Array.isArray(value);
	},

	/**
	 * Verifies if the given value is a valid email address.
	 * @param value The email to be verified.
	 * @returns {boolean} `true` if the value is a valid email address, `false` otherwise.
	 *
	 * @example
	 * ```ts
	 * Is.email('foo.bar@email.com'); //output: true
	 * Is.email('invalid-email'); //output: false
	 * ```
	 *
	 * @category Is.email
	 */
	email(value: string): boolean {
		if (typeof value !== "string" || value.length > 254) return false;

		// Parte local: de 1 a 64 caracteres (o índice do @ é o tamanho dela)
		const at = value.indexOf("@");
		if (at < 1 || at > 64) return false;

		return _EMAIL_REGEX.test(value);
	},

	/**
	 * Verifies if the given value is an odd number.
	 * @param value The value to be verified.
	 * @returns {boolean} `true` if the value is an odd number, `false` otherwise.
	 *
	 * @example
	 * ```ts
	 * Is.odd(3); //output: true
	 * Is.odd(2); //output: false
	 * ```
	 *
	 * @category Is.odd
	 */
	odd(value: number): boolean {
		return Number.isInteger(value) && Math.abs(value % 2) === 1;
	},

	/**
	 * Verifies if the given value is an even number.
	 * @param value The value to be verified.
	 * @returns {boolean} `true` if the value is an even number, `false` otherwise.
	 *
	 * @example
	 * ```ts
	 * Is.even(2); //output: true
	 * Is.even(3); //output: false
	 * ```
	 *
	 * @category Is.even
	 */
	even(value: number): boolean {
		return Number.isInteger(value) && value % 2 === 0;
	},

	/**
	 * Verifies if the given value is a valid UUID.
	 * Without `version`, only the 8-4-4-4-12 hex format is checked.
	 * With `version`, the version nibble and the RFC variant (8, 9, a, b) are also validated.
	 *
	 * @example
	 * ```ts
	 * Is.uuid('12345678-1234-1234-1234-123456789012'); // true
	 * Is.uuid('12345678-1234-4234-a234-123456789012', 4); // true
	 * Is.uuid('12345678-1234-1234-1234-123456789012', 4); // false
	 * Is.uuid('12345678-1234-1234-1234-1234567890123'); // false
	 * ```
	 *
	 * @category Is.uuid
	 */
	uuid(value: string, version?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8): boolean {
		if (typeof value !== "string") return false;

		if (version === undefined) {
			return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
		}

		return new RegExp(`^[0-9a-f]{8}-[0-9a-f]{4}-${version}[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$`, "i").test(value);
	},

	/**
	 * Verifies if the given value is a promise.
	 * @param value The value to be verified.
	 * @returns {boolean} `true` if the value is a promise, `false` otherwise.
	 *
	 * @example
	 * ```ts
	 * Is.promise(Promise.resolve()); //output: true
	 * Is.promise(new Promise(() => {})); //output: true
	 * Is.promise('not a promise'); //output: false
	 * ```
	 *
	 * @category Is.promise
	 */
	promise(value: unknown): value is PromiseLike<unknown> {
		if (value instanceof Promise) return true;

		return (typeof value === "object" || typeof value === "function") && value !== null && typeof (value as { then?: unknown }).then === "function";
	},

	/**
	 * Checks if the given value is a function.
	 * @param value The value to be checked.
	 * @returns {boolean} `true` if the value is a function, `false` otherwise.
	 *
	 * @example
	 * ```ts
	 * Is.function(function() {}); //output: true
	 * Is.function(() => {}); //output: true
	 * Is.function('not a function'); //output: false
	 * ```
	 *
	 * @category Is.function
	 */
	function(value: unknown): value is (...args: never[]) => unknown {
		return typeof value === "function";
	},

	/**
	 * Checks if the given value is a valid URL.
	 *
	 * Only `http:` and `https:` URLs are considered valid.
	 *
	 * @param value The value to be checked.
	 * @returns {boolean} `true` if the value is a valid URL, `false` otherwise.
	 *
	 * @example
	 * ```ts
	 * Is.url('https://www.example.com'); 	// true
	 * Is.url('example.com'); 				// false (withless protocol)
	 * Is.url('ftp://example.com'); 		// false
	 * Is.url('invalid-url'); 				// false
	 * ```
	 *
	 * @category Is.url
	 */
	url(value: string): boolean {
		try {
			const url = new URL(value);
			return ["http:", "https:"].includes(url.protocol);
		} catch {
			return false;
		}
	},

	/**
	 * Checks if the given value is a valid JSON string.
	 * @param value The value to be checked.
	 * @returns {boolean} `true` if the value is a valid JSON string, `false` otherwise.
	 *
	 * @example
	 * ```ts
	 * Is.json('{"key": "value"}'); //output: true
	 * Is.json('Invalid JSON'); //output: false
	 * ```
	 *
	 * @category Is.json
	 */
	json(value: string): boolean {
		if (typeof value !== "string") return false;

		try {
			JSON.parse(value);
			return true;
		} catch {
			return false;
		}
	},

	/**
	 * Checks if a date is between two other dates.
	 * @param date The date to be checked.
	 * @param start The start date of the range.
	 * @param end The end date of the range.
	 * @returns {boolean} `true` if the date is between the start and end dates, `false` otherwise.
	 *
	 * @example
	 * ```ts
	 * Is.dateBetween(new Date('2022-01-15'), new Date('2022-01-01'), new Date('2022-01-31')); //output: true
	 * Is.dateBetween(new Date('2022-02-01'), new Date('2022-01-01'), new Date('2022-01-31')); //output: false
	 * ```
	 *
	 * @category Is.dateBetween
	 */
	dateBetween(date: Date, start: Date, end: Date): boolean {
		return date >= start && date <= end;
	},

	/**
	 * Checks if a given year is a leap year.
	 *
	 * A year is a leap year if it is divisible by 4, except for end-of-century years which must be divisible by 400.
	 * This means that the year 2000 was a leap year, although 1900 was not.
	 *
	 * @param {number} [year=new Date().getFullYear()] - The year to check.
	 * @returns {boolean} True if the year is a leap year, false otherwise.
	 *
	 * @example
	 * ```ts
	 * const isLeapYear = Is.leapYear(2000);
	 * console.log(isLeapYear); // true
	 * ```
	 *
	 * @category Is.leapYear
	 */
	leapYear: (year: number = new Date().getFullYear()): boolean => {
		return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
	},
};
