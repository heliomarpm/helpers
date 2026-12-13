import { parseDate } from "./internal/parse-date";
import { Is } from "./is";

/**
 * Type representing the parts of a date.
 * @typedef {Object} DatePartsType
 * @property {number} year - The year of the date.
 * @property {number} month - The month of the date (1-12).
 * @property {number} day - The day of the date (1-31).
 * @property {number} hour - The hour of the date (0-23).
 * @property {number} minute - The minute of the date (0-59).
 * @property {number} second - The second of the date (0-59).
 * @property {number} timestamp - The timestamp of the date in milliseconds.
 *
 * @example
 * ```ts
 * const dateParts: DatePartsType = {
 *   year: 2023,
 *   month: 8,
 *   day: 1,
 *   hour: 12,
 *   minute: 0,
 *   second: 0,
 *   timestamp: 1693456000000
 * };
 * console.log(dateParts); //output: { year: 2023, month: 8, day: 1, hour: 12, minute: 0, second: 0, timestamp: 1693456000000 }
 * ```
 *
 * @category Types
 */
export type DatePartsType = {
	year: number;
	month: number;
	day: number;
	hour: number;
	minute: number;
	second: number;
	timestamp: number;
};

/**
 * To - A collection of conversion utilities for various data types.
 *
 * @category Core
 * @class
 * @author 	Heliomar P. Marques <https://navto.me/heliomarpm>
 */
export const To = {
	/**
	 * Converts a JSON object to a Record<string, T> type.
	 *
	 * @param jsonObject The JSON object to convert.
	 * @returns A new Record<string, T> object with the same key-value pairs as the original JSON object.
	 * @template T The type defined by the input JSON object.
	 * @example
	 *
	 * ```js
	 *  import { To } from '@heliomarpm/helpers';
	 *  import jsonLanguages from './languages.json';
	 *
	 *  const languages: Record<string, string> = To.dictionary<string>(jsonLanguages);
	 *  let jsonLocale: Record<string, string>
	 *  jsonLocale = require(`locales/${navigator.language}`);
	 * ```
	 *
	 * @category To.dictionary
	 */
	dictionary<T>(jsonObject: { [key: string]: T }): Record<string, T> {
		return { ...jsonObject } as Record<string, T>;
	},

	/**
	 * Converts a value to a boolean:
	 *   - booleans are returned as-is;
	 *   - finite numbers and numeric strings are `true` unless their value is 0 ('0', '0.0', '00');
	 *   - the string 'true' (case-insensitive, trimmed) is `true`;
	 *   - everything else is `false`.
	 *
	 * @example
	 * ```ts
	 * To.boolean(1); // true
	 * To.boolean('true'); // true
	 * To.boolean('TRUE'); // true
	 * To.boolean('0'); // false
	 * To.boolean('0.0'); // false
	 * To.boolean('false'); // false
	 * To.boolean(null); // false
	 * To.boolean(''); // false
	 * ```
	 *
	 * @category To.boolean
	 */
	boolean(value: unknown): boolean {
		if (typeof value === "boolean") return value;
		if (Is.numeric(value)) return Number(value) !== 0;

		return typeof value === "string" && value.trim().toLowerCase() === "true";
	},

	/**
	 * Converts a value to a Date object, using the library-wide parsing rules:
	 * date-only strings are local midnight; strings with Z/offset are absolute instants;
	 * numbers are timestamps; `dd/MM/yyyy` is supported. Impossible dates are invalid.
	 *
	 * @param {Date|string|number} input - The value to be converted.
	 * @returns {Date} A new Date object.
	 * @throws {Error} "Invalid date" if the input cannot be parsed.
	 *
	 * @example
	 * ```ts
	 * To.date('2023-08-01'); // 2023-08-01 00:00 no fuso local (não UTC)
	 * To.date('2023-08-01T10:30:00'); // horário local
	 * To.date('2023-08-01T10:30:00Z'); // instante absoluto (UTC)
	 * To.date('2023-08-01T10:30:00-03:00'); // instante absoluto (offset)
	 * To.date('01/08/2023'); // 1º de agosto de 2023
	 * To.date(1693456000000); // timestamp
	 * To.date('2025-02-30'); // lança "Invalid date"
	 * ```
	 *
	 * @category To.date
	 */
	date(input: Date | string | number): Date {
		const date = parseDate(input);

		if (date === null) {
			throw new Error("Invalid date");
		}

		return date;
	},

	/**
	 * Extracts the parts of a date (in the local time zone).
	 * Accepts the same inputs as `To.date`.
	 *
	 * @example
	 * ```ts
	 * To.dateParts('2023-08-01');
	 * // { year: 2023, month: 8, day: 1, hour: 0, minute: 0, second: 0, timestamp: <depende do fuso> }
	 * To.dateParts('2023-08-01 10:30:15');
	 * // { year: 2023, month: 8, day: 1, hour: 10, minute: 30, second: 15, timestamp: ... }
	 * ```
	 *
	 * @category To.dateParts
	 */
	dateParts(date: Date | string | number): DatePartsType {
		const parsed = To.date(date);

		return {
			year: parsed.getFullYear(),
			month: parsed.getMonth() + 1, // getMonth() é base 0
			day: parsed.getDate(),
			hour: parsed.getHours(),
			minute: parsed.getMinutes(),
			second: parsed.getSeconds(),
			timestamp: parsed.getTime(),
		};
	},

	/**
	 * Converts a value to a number. Numbers and numeric strings (finite) are converted;
	 * everything else is `NaN`. Brazilian format ('1.234,56') is not converted.
	 *
	 * @example
	 * ```ts
	 * To.number(123); // 123
	 * To.number('123'); // 123
	 * To.number('123.45'); // 123.45
	 * To.number(' 12 '); // 12
	 * To.number('abc'); // NaN
	 * To.number(Infinity); // NaN (apenas valores finitos)
	 * To.number(null); // NaN
	 * ```
	 *
	 * @category To.number
	 */
	number(value: unknown): number {
		return Is.numeric(value) ? Number(value) : Number.NaN;
	},
};
