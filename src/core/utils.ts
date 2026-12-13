import { Format } from "./format";
import { CNPJ_WEIGHTS_1, CNPJ_WEIGHTS_2, CPF_WEIGHTS_1, CPF_WEIGHTS_2, mod11 } from "./internal/mod11";
import { Is } from "./is";
import { To } from "./to";

/**
 * A utility object that provides various helper functions for common tasks.
 * @category Types
 * @internal
 */
type MemoizedFn<P extends unknown[], R> = {
	(...args: P): R;
	clear: () => void;
};

/**
 * A function that takes an input of type I and returns an output of type O.
 *
 * @category Types
 * @internal
 */
type Fn<I, O> = (input: I) => O;

/**
 * Options for retrying a function.
 * @property {number} [retries=3] - The number of times to retry the function.
 * @property {number} [delay=1000] - The delay in milliseconds between retries.
 * @property {(error: Error, attempt: number) => void} [onRetry] - A callback function that is called before each retry.
 *
 * @example
 * ```ts
 * import { Utils } from '@heliomarpm/helpers';
 *
 * const unreliableFunction = () => {
 *   if (Math.random() < 0.7) {
 *     throw new Error('Random failure');
 *   }
 *   return 'Success';
 * };
 *
 * const result = await Utils.retry(unreliableFunction, {
 *   retries: 5,
 *   delay: 2000,
 *   onRetry: (error, attempt) => {
 *     console.log(`Attempt ${attempt} failed: ${error.message}`);
 *   }
 * });
 *
 * console.log(result); // 'Success' (if successful within the retry limit)
 * ```
 *
 * @category Types
 */
export type RetryOptions = {
	retries?: number;
	delay?: number;
	onRetry?: (error: Error, attempt: number) => void;
};

let lastTimestamp = 0;
let sequence = 0;

function _randomBytes(size: number): Uint8Array {
	if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
		const buffer = new Uint8Array(size);
		crypto.getRandomValues(buffer);
		return buffer;
	}

	throw new Error("Secure crypto API not available.");
}

const _hasOwn = (obj: object, key: PropertyKey): boolean => Object.hasOwn(obj, key);

const _UNSAFE_KEYS = new Set(["__proto__", "constructor", "prototype"]);

/**
 * "a.b[0].c" -> ["a", "b", "0", "c"].
 * Lança erro em segmentos que permitiriam prototype pollution.
 */
const _parsePath = (path: string): string[] => {
	const keys = String(path ?? "").match(/[^.[\]]+/g) ?? [];

	if (keys.some((key) => _UNSAFE_KEYS.has(key))) {
		throw new Error(`Unsafe path segment in "${path}"`);
	}
	return keys;
};

const _sortText = (value: unknown): string => {
	if (value === null || value === undefined) return "";
	return typeof value === "object" ? JSON.stringify(value) : String(value);
};

/** Comparador único para sortBy e orderBy. */
const _compare = (a: unknown, b: unknown): number => {
	if (typeof a === "number" && typeof b === "number") return a - b;
	if (typeof a === "bigint" && typeof b === "bigint") return a < b ? -1 : a > b ? 1 : 0;
	if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
	return _sortText(a).localeCompare(_sortText(b));
};

/** Chave padrão do memoize: JSON que não perde undefined nem quebra com bigint. */
const _defaultMemoKey = (...args: unknown[]): string =>
	JSON.stringify(args, (_key, value) => (typeof value === "bigint" ? `${value}n` : value === undefined ? "\u0000undefined" : value));

/**
 * Utils - A collection of general-purpose utility functions.
 *
 * @category Core
 * @class
 * @author 	Heliomar P. Marques <https://navto.me/heliomarpm>
 */
export const Utils = {
	/**
	 * Generates a random valid CPF (Brazilian National Register of Individuals).
	 * Never generates repeated-digit sequences (e.g. 111.111.111-11).
	 *
	 * @param options.formatted - Returns the masked value ('123.456.789-09'). Defaults to `false`.
	 * @returns a string containing the generated CPF
	 *
	 * @example
	 * ```ts
	 * Utils.gerarCPF(); // "12345678909"
	 * Utils.gerarCPF({ formatted: true }); // "123.456.789-09"
	 * ```
	 *
	 * @category Utils.gerarCPF
	 */
	gerarCPF: (options: { formatted?: boolean } = {}): string => {
		let base: number[];
		do {
			base = Array.from({ length: 9 }, () => Math.floor(Math.random() * 10));
		} while (base.every((digit) => digit === base[0]));

		const d1 = mod11(base, CPF_WEIGHTS_1);
		const d2 = mod11([...base, d1], CPF_WEIGHTS_2);
		const cpf = [...base, d1, d2].join("");

		return options.formatted ? Format.ptBr.cpf(cpf) : cpf;
	},

	/**
	 * Generates a random valid CNPJ (Brazilian National Corporate Registration Number).
	 *
	 * @param options.alfanumerico - Generates the alphanumeric format (in effect since 2026-07-01). Defaults to `false` (numeric).
	 * @param options.formatted - Returns the masked value ('12.ABC.345/01DE-35'). Defaults to `false`.
	 * @returns a string containing the generated CNPJ
	 *
	 * @example
	 * ```ts
	 * Utils.gerarCNPJ(); // "12345678000195"
	 * Utils.gerarCNPJ({ alfanumerico: true }); // "12ABC34501DE35"
	 * Utils.gerarCNPJ({ alfanumerico: true, formatted: true }); // "12.ABC.345/01DE-35"
	 * ```
	 *
	 * @category Utils.gerarCNPJ
	 */
	gerarCNPJ: (options: { alfanumerico?: boolean; formatted?: boolean } = {}): string => {
		const { alfanumerico = false, formatted = false } = options;
		const alphabet = alfanumerico ? "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ" : "0123456789";

		let base: string;
		do {
			base = Array.from({ length: 12 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join("");
		} while (!alfanumerico && /^(\d)\1+$/.test(base));

		// Cada caractere vale (código ASCII - 48): '0'-'9' = 0-9, 'A' = 17...
		const values = Array.from(base, (char) => char.charCodeAt(0) - 48);
		const d1 = mod11(values, CNPJ_WEIGHTS_1);
		const d2 = mod11([...values, d1], CNPJ_WEIGHTS_2);
		const cnpj = `${base}${d1}${d2}`;

		return formatted ? Format.ptBr.cnpj(cnpj) : cnpj;
	},

	/**
	 * Returns a function that sorts an array of objects by the given properties.
	 *
	 * If a property name starts with a '-', the sort order is reversed.
	 *
	 * The function returned is a compare function, compliant with the API of
	 * `Array.prototype.sort()`.
	 *
	 * When sorting, all values are converted to strings. If a value is an object,
	 * it is converted to a string using `JSON.stringify()`.
	 *
	 * @param {string | string[]} properties - Properties to sort by.
	 * @returns {function} a compare function
	 *
	 * @example
	 * ```ts
	 * const validations = [
	 *     { level: "WARNING", type: "TypeA", message: "This is a warning." },
	 *     { level: "ERROR", type: "TypeE", message: "Something went wrong." },
	 *     { level: "ERROR", type: "TypeE", message: "Another error." },
	 * ];
	 *
	 * const sortedValidations = validations.sort(Utils.sortBy(['level', 'type', '-message']));
	 * console.log(sortedValidations); // [{ level: "ERROR", type: "TypeE", message: "Something went wrong." }, ...]
	 * ```
	 *
	 * @category Utils.sortBy
	 */
	sortBy(properties: string | string[]): (objA: Record<string, unknown>, objB: Record<string, unknown>) => number {
		const propertyList = Array.isArray(properties) ? properties : [properties];

		return (objA, objB) => {
			for (const property of propertyList) {
				const descending = property.startsWith("-");
				const propName = descending ? property.slice(1) : property;

				const result = _compare(objA[propName], objB[propName]);
				if (result !== 0) return descending ? -result : result;
			}
			return 0;
		};
	},

	/**
	 * Sorts an array of objects by the specified key in ascending or descending order.
	 *
	 * @template T - The type of objects within the array.
	 * @template K - The key of the object by which the array should be sorted.
	 * @param list - The array of objects to be sorted.
	 * @param key - The key of the object to sort by.
	 * @param orderBy - The order of sorting, either 'asc' for ascending or 'desc' for descending. Defaults to 'asc'.
	 * @returns A new array sorted by the specified key in the specified order.
	 *
	 * @example
	 * ```ts
	 * const people = [{ name: 'Alice', age: 30 }, { name: 'Bob', age: 25 }];
	 * const sortedByName = Utils.orderBy(people, 'name'); // Sorts by name in ascending order.
	 * const sortedByAgeDesc = Utils.orderBy(people, 'age', 'desc'); // Sorts by age in descending order.
	 * console.log(sortedByName); // [{ name: 'Alice', age: 30 }, { name: 'Bob', age: 25 }]
	 * console.log(sortedByAgeDesc); // [{ name: 'Alice', age: 30 }, { name: 'Bob', age: 25 }]
	 * ```
	 *
	 * @category Utils.orderBy
	 */
	orderBy: <T, K extends keyof T>(list: T[], key: K, orderBy: "asc" | "desc" = "asc"): T[] => {
		const direction = orderBy === "desc" ? -1 : 1;
		return [...list].sort((a, b) => _compare(a[key], b[key]) * direction);
	},

	/**
	 * Groups an array of objects by a specified key.
	 *
	 * @template T - The type of objects in the array.
	 * @template K - The type of the key to group by.
	 * @param arr - The array of objects to group.
	 * @param keyFn - A function that takes an object and returns the key to group by.
	 * @returns An object where each key is a unique value of the specified key and each value is an array of objects with that key.
	 *
	 * @example
	 *
	 * ```ts
	 * const people = [{ name: 'Alice', age: 30 }, { name: 'Bob', age: 25 }];
	 * const grouped = Utils.groupBy(people, (person) => person.age);
	 * console.log(grouped); // { 30: [{ name: 'Alice', age: 30 }], 25: [{ name: 'Bob', age: 25 }] }
	 * ```
	 *
	 * @category Utils.groupBy
	 */
	groupBy: <T, K extends PropertyKey>(arr: T[], keyFn: (item: T) => K): Record<K, T[]> => {
		const groups = new Map<string | symbol, T[]>();

		for (const item of arr) {
			const key = keyFn(item);
			const normalized = typeof key === "symbol" ? key : String(key);
			const bucket = groups.get(normalized);

			if (bucket) bucket.push(item);
			else groups.set(normalized, [item]);
		}

		return Object.fromEntries(groups) as Record<K, T[]>;
	},

	/**
	 * Divide an array into smaller chunks of a specified size.
	 *
	 * @param arr - The array to chunk.
	 * @param size - The size of each chunk.
	 * @returns An array of chunks.
	 *
	 * @example
	 * ```ts
	 * const arr = [1, 2, 3, 4, 5];
	 * const chunks = Utils.chunk(arr, 2);
	 * console.log(chunks); // [[1, 2], [3, 4], [5]]
	 * ```
	 *
	 * @category Utils.chunk
	 */
	chunk: <T>(arr: T[], size: number): T[][] => {
		if (!Number.isInteger(size) || size <= 0) throw new Error("Chunk size must be a positive integer");

		const chunks: T[][] = [];
		for (let i = 0; i < arr.length; i += size) {
			chunks.push(arr.slice(i, i + size));
		}
		return chunks;
	},

	/**
	 * Retrieves a nested value from an object using a path ("a.b" or "a.b[0].c").
	 * Only own properties are read; unsafe segments (__proto__, constructor, prototype) return `undefined`.
	 *
	 * @example
	 * ```ts
	 * const data = { user: { name: { first: "John" } }, tags: ["a", "b"] };
	 * Utils.getNestedValue<string>(data, "user.name.first"); // "John"
	 * Utils.getNestedValue<string>(data, "tags[1]"); // "b"
	 * Utils.getNestedValue(data, "user.age"); // undefined
	 * ```
	 *
	 * @category Utils.getNestedValue
	 */
	getNestedValue: <T = unknown>(obj: Record<string, unknown>, path: string): T | undefined => {
		let keys: string[];
		try {
			keys = _parsePath(path);
		} catch {
			return undefined;
		}
		if (keys.length === 0) return undefined;

		let current: unknown = obj;
		for (const key of keys) {
			if (current === null || typeof current !== "object" || !_hasOwn(current, key)) return undefined;
			current = (current as Record<string, unknown>)[key];
		}

		return current as T;
	},

	/**
	 * Sets a nested value within an object given a path ("a.b" or "a.b[0].c").
	 * Missing (or non-object) intermediate nodes are created: arrays when the next segment is an index, objects otherwise.
	 *
	 * @throws {Error} If target or path is empty, or if the path contains an unsafe segment (__proto__, constructor, prototype).
	 *
	 * @example
	 * ```ts
	 * const data = { user: { name: { first: "John" } } };
	 * Utils.setNestedValue(data, "user.name.first", "Jane");
	 * Utils.setNestedValue(data, "user.phones[0]", "1199999-0000"); // creates the array
	 * Utils.setNestedValue(data, "__proto__.admin", true); // throws
	 * ```
	 *
	 * @category Utils.setNestedValue
	 */
	setNestedValue: <T extends object>(target: T, path: string, value: unknown): void => {
		if (!target) throw new Error("Target object is required.");
		if (typeof path !== "string" || path.trim() === "") throw new Error("Path is required.");

		const keys = _parsePath(path);
		if (keys.length === 0) throw new Error("Path is required.");

		let current = target as Record<string, unknown>;

		for (let i = 0; i < keys.length - 1; i++) {
			const key = keys[i];
			const existing = _hasOwn(current, key) ? current[key] : undefined;

			if (existing === null || typeof existing !== "object") {
				current[key] = /^\d+$/.test(keys[i + 1]) ? [] : Object.create(null);
			}
			current = current[key] as Record<string, unknown>;
		}

		const lastKey = keys[keys.length - 1];
		if (_UNSAFE_KEYS.has(lastKey)) {
			throw new Error(`Unsafe path segment in "${path}"`);
		}
		current[lastKey] = value;
	},

	/**
	 * Returns the first argument if it is not null or undefined, otherwise returns the second argument.
	 * @param value The value to check.
	 * @param fallback The value to return if `value` is null or undefined.
	 * @returns The first argument if it is not null or undefined, otherwise the second argument.
	 *
	 * @example
	 * ```ts
	 * const foo = "hello";
	 * const bar = Utils.ifNull(foo, "baz"); // "hello"
	 * ```
	 *
	 * @category Utils.ifNull
	 */
	ifNull: <T>(value: T | null | undefined, fallback: T): T => {
		return value ?? fallback;
	},

	/**
	 * Returns the first non-null, non-undefined, and non-empty value from the given arguments.
	 *
	 * @param values - A list of values to check.
	 * @returns The first valid value or `undefined` if all values are null, undefined, or empty.
	 *
	 * @example
	 * ```ts
	 * const result = Utils.ifNullOrEmpty(null, '', undefined, 'Hello', 'World'); // "Hello"
	 * const result2 = Utils.ifNullOrEmpty(null, '', 0); // 0
	 * const result3 = Utils.ifNullOrEmpty([], {}); // undefined
	 * ```
	 *
	 * @remarks
	 * A value is considered "empty" if it is:
	 * - An empty string (`''` or strings with only whitespace)
	 * - An empty array (`[]`)
	 * - An empty object (`{}`)
	 *
	 * @category Utils.ifNullOrEmpty
	 */
	ifNullOrEmpty: <T>(...values: (T | null | undefined)[]): T | undefined => {
		return values.find((value): value is T => !Is.nullOrEmpty(value));
	},

	/**
	 * Generates a random UUID (Universally Unique Identifier) version 4
	 * according to RFC 4122.
	 *
	 * UUIDv4 is based entirely on cryptographically secure random numbers
	 * and provides a very high level of uniqueness with no ordering guarantees.
	 *
	 * The returned UUID has the canonical format:
	 * `xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx`
	 *
	 * Where:
	 * - `4` indicates the UUID version
	 * - `y` represents the RFC 4122 variant (`8`, `9`, `a`, or `b`)
	 *
	 * This function prefers `crypto.randomUUID()` when available and
	 * falls back to `crypto.getRandomValues()` otherwise.
	 *
	 * @returns {string} A randomly generated UUIDv4 string.
	 *
	 * @throws {Error} If a secure crypto API is not available in the environment.
	 *
	 * @example
	 * ```ts
	 * const id = Utils.UUIDv4();
	 * console.log(id);
	 * // → "550e8400-e29b-41d4-a716-446655440000"
	 * ```
	 *
	 * @example
	 * ```ts
	 * // Generating multiple UUIDs
	 * const ids = Array.from({ length: 3 }, () => Utils.UUIDv4());
	 * console.log(ids);
	 * ```
	 *
	 * @category Utils.Identifiers
	 * @see https://datatracker.ietf.org/doc/html/rfc4122
	 */
	UUIDv4: (): string => {
		if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
			return crypto.randomUUID();
		}

		const randomBytes = _randomBytes(16);

		// Set version bits to 4
		randomBytes[6] = (randomBytes[6] & 0x0f) | 0x40;
		// Set variant bits to 10xx (variant 1)
		randomBytes[8] = (randomBytes[8] & 0x3f) | 0x80;

		// Convert to hex string with dashes
		return [
			[...randomBytes.slice(0, 4)].map((b) => b.toString(16).padStart(2, "0")).join(""),
			[...randomBytes.slice(4, 6)].map((b) => b.toString(16).padStart(2, "0")).join(""),
			[...randomBytes.slice(6, 8)].map((b) => b.toString(16).padStart(2, "0")).join(""),
			[...randomBytes.slice(8, 10)].map((b) => b.toString(16).padStart(2, "0")).join(""),
			[...randomBytes.slice(10, 16)].map((b) => b.toString(16).padStart(2, "0")).join(""),
		].join("-");
	},

	/**
	 * Generates a monotonic UUID version 7 (UUIDv7).
	 *
	 * UUIDv7 is time-ordered and optimized for database indexing,
	 * log correlation, and distributed systems.
	 *
	 * It is composed of:
	 * - 48 bits: Unix timestamp in milliseconds
	 * - 4 bits: UUID version (7)
	 * - 12 bits: Monotonic sequence counter (per millisecond)
	 * - 62 bits: Cryptographically secure random data
	 *
	 * UUIDs generated within the same millisecond are guaranteed
	 * to be strictly increasing by using an internal sequence counter.
	 *
	 * The returned UUID follows the canonical format:
	 * `xxxxxxxx-xxxx-7xxx-yxxx-xxxxxxxxxxxx`
	 *
	 * Where:
	 * - `7` indicates UUID version 7
	 * - `y` represents the RFC 4122 variant (`8`, `9`, `a`, or `b`)
	 *
	 * @returns {string} A monotonic, lexicographically sortable UUIDv7 string.
	 *
	 * @throws {Error} If a secure crypto API is not available in the environment.
	 *
	 * @example
	 * ```ts
	 * const id = Utils.UUIDv7();
	 * console.log(id);
	 * // → "018f3e21-7c92-7b00-8f3a-5e3c9f3d4b2a"
	 * ```
	 *
	 * @example
	 * ```ts
	 * // Monotonic behavior (IDs are ordered)
	 * const a = Utils.UUIDv7();
	 * const b = Utils.UUIDv7();
	 *
	 * console.log(a < b); // true
	 * ```
	 *
	 * @example
	 * ```ts
	 * // Safe for database primary keys and indexes
	 * const records = [
	 *   { id: Utils.UUIDv7(), name: "Alice" },
	 *   { id: Utils.UUIDv7(), name: "Bob" }
	 * ];
	 * ```
	 *
	 * @remarks
	 * - UUIDv7 preserves chronological ordering when sorted lexicographically.
	 * - Recommended over UUIDv4 for databases and event streams.
	 * - Uses an internal monotonic counter to avoid collisions within the same millisecond.
	 *
	 * @category Identifiers
	 * @see https://datatracker.ietf.org/doc/html/draft-ietf-uuidrev-rfc4122bis
	 */
	UUIDv7: (): string => {
		const now = Date.now();

		if (now > lastTimestamp) {
			lastTimestamp = now;
			sequence = 0;
		} else {
			// Mesmo milissegundo (ou relógio que voltou): mantém o timestamp e avança o contador
			sequence++;

			if (sequence > 0x0fff) {
				// Contador esgotado: avança 1 ms lógico para preservar a ordem
				lastTimestamp++;
				sequence = 0;
			}
		}

		const timestamp = BigInt(lastTimestamp); // 48 bits
		const seq = BigInt(sequence); // 12 bits

		// 62 bits aleatórios
		let rand = 0n;
		for (const byte of _randomBytes(8)) {
			rand = (rand << 8n) | BigInt(byte);
		}
		rand &= (1n << 62n) - 1n;

		const uuid =
			(timestamp << 80n) |
			(0x7n << 76n) | // versão 7
			(seq << 64n) |
			(0b10n << 62n) | // variante RFC (10xx)
			rand;

		return [
			(uuid >> 96n).toString(16).padStart(8, "0"),
			((uuid >> 80n) & 0xffffn).toString(16).padStart(4, "0"),
			((uuid >> 64n) & 0xffffn).toString(16).padStart(4, "0"),
			((uuid >> 48n) & 0xffffn).toString(16).padStart(4, "0"),
			(uuid & 0xffffffffffffn).toString(16).padStart(12, "0"),
		].join("-");
	},

	/**
	 * Returns an array of month names for a given locale.
	 *
	 * @param options - An object with options for formatting the month names.
	 * @param options.locale - The locale string to use for formatting the month names.
	 * @param options.month - The type of month name to return. Can be 'long', 'short', or 'numeric'.
	 * @returns An array of month names (e.g., "January", "February", ...) for the specified locale.
	 *
	 * @example
	 * ```ts
	 * const months = monthNames('en-US'); // ["January", "February", ..., "December"]
	 * ```
	 *
	 * @see https://www.w3schools.com/jsref/jsref_tolocalestring.asp
	 * @category Utils.months
	 */
	months: ({ locale = "default", month = "long" }: { locale?: Intl.LocalesArgument; month?: Intl.DateTimeFormatOptions["month"] } = {}): Array<string> => {
		return Array.from({ length: 12 }, (_, i) => {
			const monthName = new Date(2000, i).toLocaleString(locale, { month });
			return monthName.charAt(0).toUpperCase() + monthName.slice(1);
		});
	},

	/**
	 * Returns an array of full weekday names for a given locale.
	 *
	 * @param {Object} [options]
	 * @param {string} [options.locale='default'] - The locale string to use for formatting the weekday names.
	 * @param {string} [options.weekday='long'] - The type of weekday name to return. Can be 'narrow', 'short', or 'long'.
	 * @returns {string[]} An array of full weekday names (e.g., "Sunday", "Monday", ...) for the specified locale.
	 *
	 * @example
	 * ```ts
	 * const days = dayNames({ locale: 'en-US', weekday: 'short' });
	 * // Output: ["Sun", "Mon", ..., "Sat"]
	 * ```
	 *
	 * @see https://www.w3schools.com/jsref/jsref_tolocalestring.asp
	 * @category Utils.weekdays
	 */
	weekdays: ({ locale = "default", weekday = "long" }: { locale?: Intl.LocalesArgument; weekday?: Intl.DateTimeFormatOptions["weekday"] } = {}): Array<string> => {
		const firstSunday = new Date(2000, 0, 1);
		firstSunday.setDate(firstSunday.getDate() - firstSunday.getDay());

		return Array.from({ length: 7 }, (_, i) => {
			const dayName = new Date(firstSunday.getFullYear(), firstSunday.getMonth(), firstSunday.getDate() + i).toLocaleString(locale, { weekday });
			return dayName.charAt(0).toUpperCase() + dayName.slice(1);
		});
	},

	/**
	 * Pauses execution for a specified duration.
	 * @param ms - The number of milliseconds to wait.
	 * @returns A promise that resolves after the specified duration.
	 *
	 * @example
	 * ```
	 * await Utils.sleep(1000); // Pauses for 1 second
	 * ```
	 *
	 * @category Utils.sleep
	 */
	sleep: async (ms: number): Promise<void> => {
		if (!(ms >= 0)) {
			throw new Error("The 'ms' parameter must be a non-negative number.");
		}

		return new Promise((resolve) => setTimeout(resolve, ms));
	},

	/**
	 * Executes a function and retries it if it fails, up to a specified number of attempts.
	 *
	 * @param fn - The function to execute and retry.
	 * @param options - Options for retrying the function.
	 * @param options.retries - The maximum number of attempts to make before giving up.
	 * @param options.delay - The duration to wait between attempts.
	 * @param options.onRetry - A callback that is called when an attempt fails.
	 * @returns A promise that resolves to the result of the function, or rejects with the last error.
	 *
	 * @example
	 * ```
	 * await Utils.retry(() => fetch('https://example.com/api/data'), {
	 *   retries: 5,
	 *   delay: 500,
	 *   onRetry: (error, attempt) => console.log(`Attempt ${attempt} failed with error ${error.message}`)
	 * });
	 * ```
	 *
	 * @category Utils.retry
	 */
	retry: async <T>(fn: () => Promise<T>, options: RetryOptions = {}): Promise<T> => {
		const { retries = 3, delay = 1000, onRetry } = options;

		if (!(delay >= 0)) {
			throw new Error("The 'delay' parameter must be a non-negative number.");
		}

		// "retries" = total de tentativas, incluindo a primeira chamada (mínimo 1)
		const attempts = Math.max(1, Math.floor(retries) || 1);

		for (let attempt = 1; attempt <= attempts; attempt++) {
			try {
				return await fn();
			} catch (error) {
				if (attempt === attempts) throw error;

				onRetry?.(error as Error, attempt);
				await Utils.sleep(delay);
			}
		}

		// Inalcançável: o laço sempre retorna ou lança
		throw new Error("Retry attempts exhausted");
	},

	/**
	 * Memoizes a function to avoid redundant computation.
	 *
	 * The default cache key is `JSON.stringify` of the arguments, so it fits primitives and plain data.
	 * For objects with circular references, functions or identity semantics, pass your own `key`.
	 *
	 * @param fn - The function to memoize.
	 * @param options.key - Builds the cache key from the arguments. Defaults to a JSON-based key.
	 * @param options.maxSize - Max cached entries; the oldest is evicted first. Defaults to unlimited.
	 *
	 * @example
	 * ```ts
	 * const add = Utils.memoize((a: number, b: number) => a + b, { maxSize: 100 });
	 * add(1, 2); // computes
	 * add(1, 2); // cached
	 * add.clear();
	 *
	 * const byId = Utils.memoize((user: { id: number }) => load(user), { key: (user) => user.id });
	 * ```
	 *
	 * @category Utils.memoize
	 */
	memoize: <P extends unknown[], R>(fn: (...args: P) => R, options: { key?: (...args: P) => unknown; maxSize?: number } = {}): MemoizedFn<P, R> => {
		const { key: resolveKey = _defaultMemoKey, maxSize = Number.POSITIVE_INFINITY } = options;
		const cache = new Map<unknown, R>();

		const memoized = (...args: P): R => {
			const key = resolveKey(...args);

			if (cache.has(key)) return cache.get(key) as R;

			const result = fn(...args);
			cache.set(key, result);

			// FIFO: descarta a entrada mais antiga ao ultrapassar o limite
			if (cache.size > maxSize) cache.delete(cache.keys().next().value);

			return result;
		};

		memoized.clear = () => cache.clear();
		return memoized;
	},

	/**
	 * Creates a debounced version of `fn`: it runs `wait` ms after the LAST call.
	 *
	 * @example
	 * ```ts
	 * const save = Utils.debounce((text: string) => api.save(text), 500);
	 * save("a");
	 * save("ab"); // only this one runs, 500 ms after the last call
	 * save.cancel(); // drops the pending call
	 * ```
	 *
	 * @category Utils.debounce
	 */
	debounce: <P extends unknown[]>(fn: (...args: P) => unknown, wait: number): ((...args: P) => void) & { cancel: () => void } => {
		let timeoutId: ReturnType<typeof setTimeout> | undefined;

		const debounced = function (this: unknown, ...args: P): void {
			clearTimeout(timeoutId);
			timeoutId = setTimeout(() => fn.apply(this, args), wait);
		};

		debounced.cancel = (): void => {
			clearTimeout(timeoutId);
			timeoutId = undefined;
		};

		return debounced;
	},

	/**
	 * Creates a throttled version of `fn`: it runs at most once per `wait` ms.
	 * The first call runs immediately; calls inside the window schedule one trailing run with the latest arguments.
	 * Returns the result of the last execution (`undefined` before the first one).
	 *
	 * @category Utils.throttle
	 */
	throttle: <P extends unknown[], R>(fn: (...args: P) => R, wait: number): ((...args: P) => R | undefined) & { cancel: () => void } => {
		let lastRun = 0;
		let timeoutId: ReturnType<typeof setTimeout> | undefined;
		let lastResult: R | undefined;

		const throttled = (...args: P): R | undefined => {
			const now = Date.now();
			const elapsed = now - lastRun;

			clearTimeout(timeoutId); // só pode existir um disparo pendente

			if (elapsed >= wait) {
				lastRun = now;
				lastResult = fn(...args);
				return lastResult;
			}

			timeoutId = setTimeout(() => {
				lastRun = Date.now();
				lastResult = fn(...args);
			}, wait - elapsed);

			return lastResult;
		};

		throttled.cancel = (): void => {
			clearTimeout(timeoutId);
			timeoutId = undefined;
		};

		return throttled;
	},

	/**
	 * Creates a version of the given function that can only be called once.
	 * The first call to the function is executed normally, but any subsequent
	 * calls return the result of the first call.
	 * @param fn - The function to wrap, which takes arguments of type P and returns R.
	 * @returns A version of the function that can only be called once, taking P and returning R.
	 *
	 * @example
	 * ```ts
	 * const add = (a: number, b: number) => a + b;
	 * const onceAdd = once(add);
	 *
	 * const result1 = onceAdd(1, 2); // Calls the function and returns 3
	 * const result2 = onceAdd(3, 4); // Returns 3
	 *
	 * const init = once(() => console.log('Inicializado'));
	 * init(); // 'Inicializado'
	 * init(); // nada acontece
	 * ```
	 *
	 * @category Utils.once
	 */
	once: <P extends unknown[], R>(fn: (...args: P) => R): ((...args: P) => R) => {
		let called = false;
		let result: R;

		return (...args: P): R => {
			if (!called) {
				result = fn(...args);
				called = true;
			}
			return result;
		};
	},

	/**
	 * Composes multiple unary functions from left to right.
	 * Ensures type safety between function outputs and inputs
	 *
	 * @param fns - An array of functions to be composed.
	 * @returns A function that takes a single argument and processes it through
	 * the composed sequence of functions.
	 *
	 * @throws Will throw an error if no functions are provided or if any argument is not a function.
	 *
	 * @example
	 * ```ts
	 * const addOne = (x: number) => x + 1;
	 * const numToString = (x: number) => String(x);
	 * const length = (s: string) => s.length;
	 *
	 * const process = Utils.pipe(addOne, numToString, length);
	 * console.log(process(5)); // 1
	 * ```
	 * @category Utils.pipe
	 */
	pipe: <T extends unknown[], R>(...fns: { [K in keyof T]: Fn<never, unknown> }): ((arg: T[0]) => R) => {
		if (fns.length === 0) {
			throw new Error("No functions provided to pipe");
		}
		if (fns.length === 1) {
			return fns[0] as (arg: T[0]) => R;
		}
		return fns.reduce((acc, fn) => (input) => fn(acc(input) as never)) as (arg: T[0]) => R;
	},
	// pipe: <T extends AnyValue[], R>(...fns: { [K in keyof T]: Fn<AnyValue, AnyValue> }): ((arg: T[0]) => R) => {
	// 	if (fns.length === 0) {
	// 		throw new Error("No functions provided to pipe");
	// 	}

	// 	return (input: T[0]) => {
	// 		return fns.reduce((acc, fn, index) => {
	// 			if (typeof fn !== "function") {
	// 				throw new Error(`Argument at index ${index} is not a function`);
	// 			}
	// 			return fn(acc);
	// 		}, input) as R;
	// 	};
	// },

	/**
	 * Composes multiple unary functions from right to left.
	 * Ensures type safety between function outputs and inputs
	 *
	 * @param fns - An array of functions to be composed.
	 * @returns A function that takes a single argument and processes it through
	 * the composed sequence of functions.
	 *
	 * @throws Will throw an error if no functions are provided or if any argument is not a function.
	 *
	 * @example
	 *
	 * ```ts
	 * const addOne = (x: number) => x + 1;
	 * const numToString = (x: number) => String(x);
	 * const length = (s: string) => s.length;
	 *
	 * const process = Utils.compose(length, numToString, addOne);
	 * console.log(process(5)); // 1
	 * ```
	 * @category Utils.compose
	 */
	compose: <T extends unknown[], R>(...fns: { [K in keyof T]: Fn<never, unknown> }): ((arg: T[0]) => R) => {
		if (fns.length === 0) {
			throw new Error("No functions provided to compose");
		}
		if (fns.length === 1) {
			return fns[0] as (arg: T[0]) => R;
		}
		return fns.reduceRight((acc, fn) => (input) => fn(acc(input) as never)) as (arg: T[0]) => R;
	},
	// compose<T>(...fns: Array<(arg: T) => T>): (arg: T) => T {
	// 	// return pipe(...fns.reverse());
	// 	return (arg: T) => fns.reduceRight((acc, fn) => fn(acc), arg);
	// }

	/**
	 * Generates a random integer between the specified minimum and maximum values, inclusive.
	 * @param min - The minimum value (inclusive).
	 * @param max - The maximum value (inclusive).
	 * @returns A random integer between `min` and `max`.
	 *
	 * @example
	 * ```ts
	 * const randomNum = Utils.randomNum(1000, 2000);
	 * console.log(randomNum); // Outputs a random integer between 1000 and 2000
	 * ```
	 *
	 * @category Utils.randomNum
	 */
	randomNum: (min: number, max: number): number => {
		// throw new Error("The 'min' parameter must be less than 'max'.");
		if (min > max) return Number.NaN;
		if (min === max) return min;

		return Math.floor(Math.random() * (max - min + 1)) + min;
	},

	/**
	 * Returns a random value from the given array.
	 * @param values - The array of values to choose from.
	 * @returns A random value from the given array.
	 *
	 * @example
	 *
	 * ```ts
	 * const randomValue = Utils.randomValue(["apple", "banana", "cherry"]);
	 * console.log(randomValue); // Outputs a random value from the array
	 * ```
	 *
	 * @category Utils.randomValue
	 */
	randomValue: <T>(values: T[]): T => {
		return values[Utils.randomNum(0, values.length - 1)];
	},

	/**
	 * Clamps a number between a minimum and maximum value.
	 * @param num - The number to clamp.
	 * @param min - The minimum value.
	 * @param max - The maximum value.
	 * @returns The clamped number.
	 *
	 * @example
	 * ```ts
	 * const clampedValue = Utils.clamp(10, 1, 5);
	 * console.log(clampedValue); // Outputs: 5
	 * ```
	 *
	 * @category Utils.clamp
	 */
	clamp: (num: number, min: number, max: number): number => {
		if (min > max) {
			throw new Error("The 'min' parameter must be less than or equal to 'max'.");
		}
		return Math.min(Math.max(num, min), max);
	},

	/**
	 * Creates a new object by omitting specified keys from the original object.
	 *
	 * @param obj - The source object.
	 * @param keys - An array of keys to omit from the source object.
	 * @returns A new object containing all key-value pairs except the omitted keys.
	 *
	 * @example
	 * ```ts
	 * const user = { id: 1, name: 'John', age: 30, email: 'dL5mW@example.com' };
	 *
	 * const omittedUser = Utils.omit(user, ['id', 'email']);
	 * console.log(omittedUser); // { name: 'John', age: 30 }
	 * ```
	 *
	 * @category Utils.omit
	 */
	omit: <T extends object, K extends keyof T>(obj: T, keys: readonly K[]): Omit<T, K> => {
		if (typeof obj !== "object" || obj === null) {
			throw new Error("The 'obj' parameter must be a non-null object.");
		}
		if (!Array.isArray(keys)) {
			throw new Error("The 'keys' parameter must be an array of strings.");
		}

		return Object.fromEntries(Object.entries(obj).filter(([key]) => !keys.includes(key as K))) as Omit<T, K>;
	},

	/**
	 * Creates a new object by omitting specified paths from the original object.
	 *
	 * @param obj - The source object.
	 * @param paths - An array of paths to omit from the source object.
	 * @returns A new object containing all key-value pairs except the omitted paths.
	 *
	 * @example
	 * ```ts
	 * const user = { id: 1, name: 'John', age: 34, childs: [ {name: 'John II', age: 10 }, { name: 'Jane II', age: 8 }, { name: 'dog', age: 2 } ]  };
	 *
	 * const omittedDog = Utils.deepOmit(user, ['id', 'age', 'childs.2']);
	 * console.log(omittedDog); // { name: 'John', childs: [ {name: 'John II', age: 10 }, { name: 'Jane II', age: 8 } ] }
	 *
	 * const omittedProps = Utils.deepOmit(user, ['id', 'age', 'childs']);
	 * console.log(omittedProps); // { name: 'John' }
	 * ```
	 *
	 * @category Utils.deepOmit
	 *
	 */
	deepOmit: <T extends object>(obj: T, paths: readonly string[]): Partial<T> => {
		if (typeof obj !== "object" || obj === null) {
			throw new Error("The 'obj' parameter must be a non-null object.");
		}
		if (!Array.isArray(paths)) {
			throw new Error("The 'paths' parameter must be an array of strings.");
		}

		const clone = structuredClone(obj) as Record<string, unknown>;
		const REMOVED = Symbol("removed");
		const touched = new Set<unknown[]>();

		for (const path of paths) {
			const keys = _parsePath(path);
			const last = keys.at(-1);
			if (last === undefined) continue;

			let parent: unknown = clone;
			for (const key of keys.slice(0, -1)) {
				if (parent === null || typeof parent !== "object" || !_hasOwn(parent, key)) {
					parent = undefined;
					break;
				}
				parent = (parent as Record<string, unknown>)[key];
			}

			if (parent === null || typeof parent !== "object" || !_hasOwn(parent, last)) continue;

			if (Array.isArray(parent)) {
				if (!/^\d+$/.test(last)) continue;
				// Só marca: os índices dos outros paths continuam valendo até a compactação
				parent[Number(last)] = REMOVED;
				touched.add(parent);
			} else {
				delete (parent as Record<string, unknown>)[last];
			}
		}

		// Compacta os arrays que tiveram itens removidos
		for (const arr of touched) {
			let write = 0;
			for (let read = 0; read < arr.length; read++) {
				if (arr[read] !== REMOVED) arr[write++] = arr[read];
			}
			arr.length = write;
		}

		return clone as Partial<T>;
	},

	/**
	 * Creates a new object by picking specified keys from the original object.
	 *
	 * @param obj - The source object.
	 * @param keys - An array of keys to pick from the source object.
	 * @returns A new object containing only the picked key-value pairs.
	 *
	 * @example
	 * ```ts
	 * const user = { id: 1, name: 'John', age: 30, email: 'dL5mW@example.com' };
	 * const pickedUser = Utils.pick(user, ['id', 'name']);
	 * console.log(pickedUser); // { id: 1, name: 'John' }
	 * ```
	 *
	 * @category Utils.pick
	 */
	pick: <T extends object, K extends keyof T>(obj: T, keys: readonly K[]): Pick<T, K> => {
		if (typeof obj !== "object" || obj === null) {
			throw new Error("The 'obj' parameter must be a non-null object.");
		}
		if (!Array.isArray(keys)) {
			throw new Error("The 'keys' parameter must be an array of strings.");
		}

		return Object.fromEntries((keys as readonly K[]).filter((key) => _hasOwn(obj, key)).map((key) => [key, obj[key]] as const)) as Pick<T, K>;
	},

	/**
	 * Creates a new object by picking specified paths from the original object.
	 *
	 * @param obj - The source object.
	 * @param paths - An array of paths to pick from the source object.
	 * @returns A new object containing only the picked key-value pairs.
	 *
	 * @example
	 *
	 * ```ts
	 * const user = { id: 1, name: 'John', age: 34, childs: [ {name: 'John II', age: 10 }, { name: 'Jane II', age: 8 }, { name: 'dog', age: 2 } ]  };
	 *
	 * const pickedDog = Utils.deepPick(user, ['id', 'age', 'childs.2']);
	 * console.log(pickedDog); // { id: 1, age: 34, childs: [ {name: 'dog', age: 2 } ] }
	 *
	 * const pickedProps = Utils.deepPick(user, ['id', 'age', 'childs']);
	 * console.log(pickedProps); // { id: 1, age: 34, childs: [ {name: 'John II', age: 10 }, { name: 'Jane II', age: 8 }, { name: 'dog', age: 2 } ] }
	 * ```
	 *
	 * @category Utils.deepPick
	 */
	deepPick: <T extends object>(obj: T, paths: readonly string[]): Partial<T> => {
		if (typeof obj !== "object" || obj === null) {
			throw new Error("The 'obj' parameter must be a non-null object.");
		}
		if (!Array.isArray(paths)) {
			throw new Error("The 'paths' parameter must be an array of strings.");
		}

		const result: Record<string, unknown> = {};
		const sparse = new Set<unknown[]>(); // arrays criados aqui, com "buracos" a compactar

		for (const path of paths) {
			const keys = _parsePath(path);
			let src: unknown = obj;
			let dst: Record<string, unknown> = result;

			for (let i = 0; i < keys.length; i++) {
				const key = keys[i];
				if (src === null || typeof src !== "object" || !_hasOwn(src, key)) break;

				const value = (src as Record<string, unknown>)[key];

				if (i === keys.length - 1) {
					dst[key] = structuredClone(value); // clone profundo: não compartilha referência
					break;
				}

				if (value === null || typeof value !== "object") break; // não dá para descer

				const existing = _hasOwn(dst, key) ? dst[key] : undefined;
				if (existing === null || typeof existing !== "object") {
					const created: Record<string, unknown> | unknown[] = Array.isArray(value) ? [] : {};
					if (Array.isArray(created)) sparse.add(created);
					dst[key] = created;
				}

				dst = dst[key] as Record<string, unknown>;
				src = value;
			}
		}

		// Compacta os arrays esparsos (ex.: 'childs.2' deixa buracos nos índices 0 e 1)
		for (const arr of sparse) {
			const dense = arr.filter(() => true); // filter ignora buracos
			arr.length = 0;
			for (let i = 0; i < dense.length; i++) arr[i] = dense[i];
		}

		return result as Partial<T>;
	},

	/**
	 * Returns the day of the year (1-366) in the local time zone.
	 *
	 * @param {Date|string|number} [input=new Date()] - The date to get the day of the year for.
	 * @returns {number} The day of the year (1-365).
	 *
	 * @example
	 * ```ts
	 * Utils.dayOfYear('2025-03-01'); // 60
	 * Utils.dayOfYear('2024-12-31'); // 366
	 * ```
	 *
	 * @category Utils.dayOfYear
	 */
	dayOfYear: (input: Date | string | number = new Date()): number => {
		const date = To.date(input);
		// Date.UTC só serve de régua de dias: evita as lacunas do horário de verão
		const current = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
		const start = Date.UTC(date.getFullYear(), 0, 0);

		return Math.round((current - start) / 86_400_000);
	},

	/**
	 * Returns the number of days in a given month.
	 *
	 * @param {number} [year=new Date().getFullYear()] - The year to get the number of days for.
	 * @param {number} [month=new Date().getMonth() + 1] - The month to get the number of days for (1-12).
	 * @returns {number} The number of days in the given month.
	 *
	 * @throws {Error} If year is not an integer or month is not between 1 and 12.
	 *
	 * @example
	 * ```ts
	 * Utils.daysInMonth(2025, 1); // 31
	 * Utils.daysInMonth(2024, 2); // 29
	 * ```
	 *
	 * @category Utils.daysInMonth
	 */
	daysInMonth: (year: number = new Date().getFullYear(), month: number = new Date().getMonth() + 1): number => {
		if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) {
			throw new Error("Year must be an integer and month must be between 1 and 12.");
		}

		return new Date(Date.UTC(year, month, 0)).getUTCDate();
	},

	/**
	 * Returns the ISO 8601 week number (1-53) in the local time zone.
	 *
	 * @param {Date|string|number} [input=new Date()] - The date to get the week of the year for.
	 * @returns {number} The week of the year (1-53).
	 *
	 * @example
	 * ```ts
	 * Utils.weekOfYear('2025-01-01'); // 1
	 * Utils.weekOfYear('2024-12-30'); // 1 (semana ISO pertence a 2025)
	 * ```
	 *
	 * @category Utils.weekOfYear
	 */
	weekOfYear: (input: Date | string | number = new Date()): number => {
		const date = To.date(input);
		const temp = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));

		// Ajusta para a quinta-feira da semana atual (regra ISO)
		const day = temp.getUTCDay() || 7;
		temp.setUTCDate(temp.getUTCDate() + 4 - day);

		const yearStart = Date.UTC(temp.getUTCFullYear(), 0, 1);

		return Math.ceil(((temp.getTime() - yearStart) / 86_400_000 + 1) / 7);
	},

	/**
	 * Returns the easter date
	 *
	 * @param year - The year to get the easter date for. Defaults to the current year.
	 * @returns {Date} The easter date.
	 *
	 * @example
	 * ```ts
	 * const easterDate = Utils.easterDate(2022);
	 * console.log(easterDate); // Date(2022, 3, 17) -> April 17, 2022
	 * ```
	 *
	 * @category Utils.easterDate
	 */
	easterDate: (year: number = new Date().getUTCFullYear()): Date => {
		// Cálculos baseados no algoritmo de computus (Método de Meeus)
		const goldenNumber = year % 19; // Número áureo
		const century = Math.floor(year / 100);
		const skippedLeapYears = Math.floor(century / 4);
		const correctionFactor = Math.floor((century + 8) / 25);
		const moonCorrection = Math.floor((century - correctionFactor + 1) / 3);

		const epact = (19 * goldenNumber + century - skippedLeapYears - moonCorrection + 15) % 30;
		const weekdayCorrection = (32 + 2 * (century % 4) + 2 * Math.floor((year % 100) / 4) - epact - (year % 4)) % 7;
		const marchOffset = Math.floor((goldenNumber + 11 * epact + 22 * weekdayCorrection) / 451);

		const month = Math.floor((epact + weekdayCorrection - 7 * marchOffset + 114) / 31) - 1; // 0 = jan
		const day = ((epact + weekdayCorrection - 7 * marchOffset + 114) % 31) + 1;

		return new Date(year, month, day);
	},
};
