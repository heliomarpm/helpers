import { parseDateInfo } from "./internal/parse-date";

// Aceita {name}, {user.name} e {0}; espaços dentro das chaves são tolerados: { name }
const _NAMED_PLACEHOLDER = /\{\s*([\w$]+(?:\.[\w$]+)*)\s*\}/g;
const _POSITIONAL_PLACEHOLDER = /\{(\d+)\}/g;

const _interpolateNamed = (template: string, values: Record<string, unknown>): string =>
	template.replace(_NAMED_PLACEHOLDER, (_match, path: string) => {
		let current: unknown = values;

		// Só propriedades próprias: {constructor}, {toString} e {__proto__} nunca resolvem
		for (const key of path.split(".")) {
			if (current === null || typeof current !== "object" || !Object.hasOwn(current, key)) {
				throw new Error(`Placeholder "${path}" not found in values`);
			}
			current = (current as Record<string, unknown>)[key];
		}

		if (current === null || current === undefined) {
			throw new Error(`Placeholder "${path}" has no value`);
		}

		return String(current);
	});

const _interpolatePositional = (template: string, variables: Array<string | number>): string => {
	const indexes = [...template.matchAll(_POSITIONAL_PLACEHOLDER)].map((match) => Number(match[1]));

	if (indexes.length === 0) throw new Error("No placeholders found in template");
	if (Math.max(...indexes) >= variables.length) throw new Error("Placeholder index out of range");

	return template.replace(_POSITIONAL_PLACEHOLDER, (_match, index: string) => String(variables[Number(index)]));
};

function _interpolate(template: string, values: Record<string, unknown>): string;
function _interpolate(template: string, ...variables: Array<string | number>): string;
function _interpolate(template: string, ...args: unknown[]): string {
	if (!template) return "";
	if (args.length === 0) return template;

	const [first] = args;
	const isNamed = args.length === 1 && typeof first === "object" && first !== null && !Array.isArray(first);

	return isNamed ? _interpolateNamed(template, first as Record<string, unknown>) : _interpolatePositional(template, args as Array<string | number>);
}

/**
 * Format - A collection of formatting utilities for strings, numbers, and dates.
 *
 * @category Core
 * @class
 * @author Heliomar P. Marques <https://navto.me/heliomarpm>
 */
export const Format = {
	/**
	 * Formatações em português brasileiro.
	 *
	 * @example
	 * ```ts
	 * import { Format } from '@heliomarpm/helpers';
	 *
	 * const cnpj = Format.ptBr.cnpj('12345678000195'); // Output: '12.345.678/0001-95'
	 * const cpf = Format.ptBr.cpf('12345678909'); // Output: '123.456.789-09'
	 * const cep = Format.ptBr.cep('12345678'); // Output: '12345-678'
	 * const telefone1 = Format.ptBr.telefone('11987654321'); // Output: '(11) 98765-4321'
	 * const telefone2 = Format.ptBr.telefone('987654321', '11'); // Output: '(11) 98765-4321'
	 * const valorPorExtenso = Format.ptBr.valorPorExtenso(123456); // Output: 'cento e vinte e três mil quatrocentos e cinquenta e seis'
	 * ```
	 *
	 * @namespace ptBr
	 * @category Format.ptBr
	 */
	ptBr: {
		/**
		 * Formata um CNPJ, numérico ou alfanumérico (formato vigente desde 01/07/2026).
		 *
		 * Aceita o valor com ou sem máscara, em maiúsculas ou minúsculas.
		 * As 12 primeiras posições (raiz + ordem) podem ter letras e números;
		 * as 2 últimas (dígitos verificadores) são sempre numéricas.
		 * Esta função apenas formata: não valida os dígitos verificadores (use `Is.cnpj`).
		 *
		 * @param {string} value O valor a ser formatado.
		 * @param {string} fallback O valor a ser retornado caso o valor informado esteja incorreto.
		 * @returns {string} O CNPJ formatado, sempre com letras em maiúsculo.
		 *
		 * @example
		 * ```ts
		 * Format.ptBr.cnpj('12345678000195'); // Output: '12.345.678/0001-95'
		 * Format.ptBr.cnpj('12ABC34501DE35'); // Output: '12.ABC.345/01DE-35'
		 * Format.ptBr.cnpj('12.abc.345/01de-35'); // Output: '12.ABC.345/01DE-35'
		 * Format.ptBr.cnpj('123', 'inválido'); // Output: 'inválido'
		 * ```
		 */
		cnpj: (value: string, fallback = "CNPJ com formato incorreto!"): string => {
			const clean = String(value ?? "")
				.replace(/[^0-9A-Za-z]/g, "")
				.toUpperCase();

			// 12 posições alfanuméricas + 2 dígitos verificadores numéricos
			if (!/^[0-9A-Z]{12}\d{2}$/.test(clean)) {
				return fallback;
			}

			return clean.replace(/^(.{2})(.{3})(.{3})(.{4})(.{2})$/, "$1.$2.$3/$4-$5");
		},

		/**
		 * Formata um CPF.
		 *
		 * @param {string} value O valor a ser formatado.
		 * @param {string} fallback O valor a ser retornado caso o valor informado esteja incorreto.
		 * @returns {string} O CPF formatado.
		 *
		 * @example
		 * ```ts
		 * const cpf = Format.ptBr.cpf('12345678909'); // Output: '123.456.789-09'
		 * ```
		 */
		cpf: (value: string, fallback = "CPF com formato incorreto!"): string => {
			const number = Format.onlyNumbers(value);

			if (number?.length !== 11) {
				return fallback;
			}
			return number.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
		},

		/**
		 * Formata um CEP.
		 *
		 * @param {string} value O valor a ser formatado.
		 * @param {string} [fallback="CEP está incorreto!"] O valor a ser retornado caso o valor informado esteja incorreto.
		 * @returns {string} O CEP formatado.
		 *
		 * @example
		 * ```ts
		 * const cep = Format.ptBr.cep('12345678'); // Output: '12345-678'
		 * ```
		 */
		cep: (value: string, fallback = "CEP com formato incorreto!"): string => {
			const number = Format.onlyNumbers(value);

			if (number.length !== 8) {
				return fallback;
			}

			return number.replace(/(\d{5})(\d{3})/, "$1-$2");
		},

		/**
		 * Formata um número de telefone brasileiro.
		 * Se o número tiver menos de 10 dígitos, o código de área padrão será adicionado.
		 * Se o número tiver 8 ou 9 dígitos, será formatado como um número local.
		 * Se o número tiver 10 ou 11 dígitos, será formatado com o código de área.
		 *
		 * @param value O valor a ser formatado. (ex. '33987654321')
		 * @param defaultAreaCode O código de área padrão a ser usado se o número tiver menos de 10 dígitos. (ex. '33')
		 * @param fallback O valor a ser retornado caso o valor informado esteja incorreto.
		 * @returns O número de telefone formatado.
		 *
		 * @example
		 * ```ts
		 * Format.ptBr.telefone('33987654321'); // '33 98765-4321'
		 * Format.ptBr.telefone('987654321', '11'); // '11 98765-4321'
		 * Format.ptBr.telefone('87654321', '11'); // '11 8765-4321'
		 * Format.ptBr.telefone('87654321'); // '8765-4321' (sem DDD, formata como número local)
		 * Format.ptBr.telefone('123'); // 'Telefone com formato incorreto!'
		 * ```
		 *
		 * @see https://en.wikipedia.org/wiki/Telephone_numbers_in_Brazil
		 * @see https://en.wikipedia.org/wiki/List_of_country_calling_codes
		 * @see https://en.wikipedia.org/wiki/Area_codes_in_Brazil
		 */
		telefone: (value: string, defaultAreaCode = "", fallback = "Telefone com formato incorreto!"): string => {
			let number = Format.onlyNumbers(value);
			const areaCode = Format.onlyNumbers(defaultAreaCode);

			number = number.length < 10 ? `${areaCode}${number}` : number;

			if (number.length < 8 || number.length > 11) {
				return fallback;
			}

			if (number.length === 8 || number.length === 9) {
				return number.replace(/(\d{4,5})(\d{4})/, "$1-$2");
			}

			return number.replace(/(\d{2})(\d{4,5})(\d{4})/, "$1 $2-$3");
		},

		/**
		 * Converte um número inteiro em uma string escrita por extenso (pt-BR).
		 *
		 * Regra do "e" entre grupos: usado antes do último grupo quando ele é
		 * menor que 100 ou uma centena redonda ("mil e duzentos", "um milhão e um").
		 *
		 * @param value Inteiro entre 0 e 999_999_999_999_999_999. Acima de 2^53, use bigint.
		 * @returns Uma string com o valor escrito por extenso.
		 * @throws {Error} Se o valor não for inteiro ou estiver fora do intervalo.
		 *
		 * @example
		 * ```ts
		 * Format.ptBr.valorPorExtenso(0); // "zero"
		 * Format.ptBr.valorPorExtenso(100); // "cem"
		 * Format.ptBr.valorPorExtenso(1000); // "mil"
		 * Format.ptBr.valorPorExtenso(1200); // "mil e duzentos"
		 * Format.ptBr.valorPorExtenso(1234); // "mil duzentos e trinta e quatro"
		 * Format.ptBr.valorPorExtenso(1_000_000); // "um milhão"
		 * Format.ptBr.valorPorExtenso(2_500_000); // "dois milhões e quinhentos mil"
		 * Format.ptBr.valorPorExtenso(1_000_000_001); // "um bilhão e um"
		 * Format.ptBr.valorPorExtenso(2_000_000_000_000_000); // "dois quatrilhões"
		 * ```
		 */
		valorPorExtenso: (value: number | bigint): string => {
			if (typeof value === "number" && !Number.isSafeInteger(value)) {
				throw new Error("O valor deve ser um inteiro seguro (use bigint para valores muito grandes)");
			}

			const big = BigInt(value);

			if (big < 0n || big >= 1000n ** 6n) {
				throw new Error("O valor deve estar entre 0 e 999_999_999_999_999_999");
			}

			if (big === 0n) return "zero";

			const units = ["", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove"];
			const teens = ["dez", "onze", "doze", "treze", "quatorze", "quinze", "dezesseis", "dezessete", "dezoito", "dezenove"];
			const tens = ["", "", "vinte", "trinta", "quarenta", "cinquenta", "sessenta", "setenta", "oitenta", "noventa"];
			const hundreds = ["", "cento", "duzentos", "trezentos", "quatrocentos", "quinhentos", "seiscentos", "setecentos", "oitocentos", "novecentos"];
			// [singular, plural] por escala; o índice 0 (unidades) não tem nome
			const scales = [
				["", ""],
				["mil", "mil"],
				["milhão", "milhões"],
				["bilhão", "bilhões"],
				["trilhão", "trilhões"],
				["quatrilhão", "quatrilhões"],
			];

			// 1..999 por extenso
			const convertGroup = (n: number): string => {
				if (n === 100) return "cem";

				const parts: string[] = [];
				const rest = n % 100;

				if (n >= 100) parts.push(hundreds[Math.floor(n / 100)]);

				if (rest > 0) {
					if (rest < 10) {
						parts.push(units[rest]);
					} else if (rest < 20) {
						parts.push(teens[rest - 10]);
					} else {
						const ten = tens[Math.floor(rest / 10)];
						const unit = rest % 10;
						parts.push(unit ? `${ten} e ${units[unit]}` : ten);
					}
				}

				return parts.join(" e ");
			};

			// Grupos de 3 dígitos: [unidades, milhares, milhões, ...]
			const groups: number[] = [];
			for (let rest = big; rest > 0n; rest /= 1000n) {
				groups.push(Number(rest % 1000n));
			}

			// Leitura da maior para a menor escala, ignorando grupos zerados
			const words: string[] = [];
			for (let i = groups.length - 1; i >= 0; i--) {
				const group = groups[i];
				if (group === 0) continue;

				if (i === 0) {
					words.push(convertGroup(group));
				} else if (i === 1 && group === 1) {
					words.push("mil"); // "mil", e não "um mil"
				} else {
					words.push(`${convertGroup(group)} ${scales[i][group === 1 ? 0 : 1]}`);
				}
			}

			if (words.length === 1) return words[0];

			// "e" antes do último grupo se ele for < 100 ou centena redonda
			const lastGroup = groups[groups.findIndex((g) => g > 0)];
			const connector = lastGroup < 100 || lastGroup % 100 === 0 ? " e " : " ";

			return `${words.slice(0, -1).join(" ")}${connector}${words.at(-1)}`;
		},
	},

	/**
	 * Formats a Date object into a string according to the specified format.
	 *
	 * Supported formats are:
	 * - 'a': 'am' or 'pm' in lowercase
	 * - 'A': 'AM' or 'PM' in uppercase
	 * - 'hh': two-digit hours in 12h format (01-12)
	 * - 'h': hours in 12h format (1-12)
	 * - 'HH': two-digit hours in 24h format (00-23)
	 * - 'H': hours in 24h format (0-23)
	 * - 'mm': two-digit minutes (00-59)
	 * - 'ss': two-digit seconds (00-59)
	 * - 'SSS': three-digit milliseconds (000-999)
	 * - 'yyyy': four-digit year (2024)
	 * - 'yy': two-digit year (24)
	 * - 'MMMM': full month name (January, February, ...)
	 * - 'MMM': abbreviated month name (Jan, Feb, ...)
	 * - 'MM': two-digit month (01-12)
	 * - 'M': month (1-12)
	 * - 'dddd': full weekday name (Sunday, Monday, ...)
	 * - 'ddd': abbreviated weekday name (Sun, Mon, ...)
	 * - 'dd': two-digit day (01-31)
	 * - 'd': day (1-31)
	 * - '[text]': literal, uninterpreted (eg.: 'dd [de] MMMM')
	 *
	 * @param {Date|string|number} date - The date to format.
	 * @param {string} format - The desired format for the output string.
	 * @param {object} [options] - Options for formatting:
	 * - `locale`: The locale to use for formatting. Defaults to "default".
	 * - `timeZoneUTC`: converts the date to UTC before formatting. Defaults to `false`.
	 *   Without it, strings with `Z` or an offset are shown as written (no conversion);
	 *   `Date` and `number` inputs, which have no written form, are shown in the local time zone.
	 * @returns {string} The date formatted as a string.
	 *
	 * @example
	 * ```ts
	 * Format.date('2025-03-02', 'dddd, dd MMMM yyyy', { locale: 'en-US' }); // 'Sunday, 02 March 2025'
	 * Format.date('2025-03-02', 'dd [de] MMMM [de] yyyy', { locale: 'pt-BR' }); // '02 de março de 2025'
	 * ```
	 *
	 * @see https://www.w3schools.com/jsref/jsref_tolocalestring.asp
	 * @category Format.date
	 */
	date: (date: Date | string | number, format: string, options: { locale?: Intl.LocalesArgument; timeZoneUTC?: boolean } = {}): string => {
		const { locale = "default", timeZoneUTC = false } = options;

		const parsed = parseDateInfo(date);
		if (parsed === null) throw new Error("Invalid date provided");

		// O fuso de exibição vem só da opção; o tipo da entrada não altera o resultado
		let dateValue = parsed.date;
		let useUTC = timeZoneUTC;

		// String com Z/offset: exibe a hora como foi escrita, sem converter para o fuso da máquina
		if (!timeZoneUTC && parsed.offsetMinutes !== null) {
			dateValue = new Date(dateValue.getTime() + parsed.offsetMinutes * 60_000);
			useUTC = true;
		}

		// Funções para extrair valores coerentes
		const get = (utc: boolean) => ({
			month: utc ? dateValue.getUTCMonth() : dateValue.getMonth(),
			day: utc ? dateValue.getUTCDate() : dateValue.getDate(),
			year: utc ? dateValue.getUTCFullYear() : dateValue.getFullYear(),
			hour: utc ? dateValue.getUTCHours() : dateValue.getHours(),
			min: utc ? dateValue.getUTCMinutes() : dateValue.getMinutes(),
			sec: utc ? dateValue.getUTCSeconds() : dateValue.getSeconds(),
			ms: utc ? dateValue.getUTCMilliseconds() : dateValue.getMilliseconds(),
		});

		const { month, day, year, hour, min, sec, ms } = get(useUTC);
		const hr12 = hour % 12 || 12;
		const ampm = hour < 12 ? "am" : "pm";

		// nomes localizados
		// const opts = { timeZone: useUTC ? "UTC" : undefined } as const;
		// const monthName = new Intl.DateTimeFormat(locale, { month: "long", ...opts }).format(dateValue);
		// const shortMonthName = new Intl.DateTimeFormat(locale, { month: "short", ...opts }).format(dateValue);
		// const dayName = new Intl.DateTimeFormat(locale, { weekday: "long", ...opts }).format(dateValue);
		// const shortDayName = new Intl.DateTimeFormat(locale, { weekday: "short", ...opts }).format(dateValue);

		const intlOpts = { timeZone: useUTC ? "UTC" : undefined } as const;
		const nameOf = (field: "month" | "weekday", style: "long" | "short"): string => new Intl.DateTimeFormat(locale, { [field]: style, ...intlOpts }).format(dateValue);

		// Cada token é resolvido sob demanda: só cria Intl se o formato usar nomes
		const map: Record<string, () => string> = {
			a: () => ampm,
			A: () => ampm.toUpperCase(),
			hh: () => String(hr12).padStart(2, "0"),
			h: () => String(hr12),
			HH: () => String(hour).padStart(2, "0"),
			H: () => String(hour),
			mm: () => String(min).padStart(2, "0"),
			ss: () => String(sec).padStart(2, "0"),
			SSS: () => String(ms).padStart(3, "0"),
			yyyy: () => String(year),
			yy: () => String(year).slice(-2),
			MMMM: () => nameOf("month", "long"),
			MMM: () => nameOf("month", "short").slice(0, 3),
			MM: () => String(month + 1).padStart(2, "0"),
			M: () => String(month + 1),
			dddd: () => nameOf("weekday", "long"),
			ddd: () => nameOf("weekday", "short").slice(0, 3),
			dd: () => String(day).padStart(2, "0"),
			d: () => String(day),
		};

		// Texto entre colchetes é literal; os demais tokens são resolvidos pelo map
		return format.replace(/\[([^\]]*)\]|a|A|hh|h|HH|H|mm|ss|SSS|yyyy|yy|MMMM|MMM|MM|M|dddd|ddd|dd|d/g, (matched: string, literal?: string) => literal ?? map[matched]());
	},

	/**
	 * Formats a number as a currency string.
	 * Defaults to Brazilian Real (BRL) and pt-BR locale.
	 *
	 * @param value - The number to format.
	 * @param options - Optional `locale` and `currency`.
	 * @returns A string representing the formatted currency.
	 * @throws {Error} If the value is not a number or bigint.
	 *
	 * @example
	 * ```ts
	 * Format.currency(1234.56); // 'R$ 1.234,56'
	 * Format.currency(1234.56, { currency: 'USD' }); // 'US$ 1.234,56'
	 * Format.currency(1234.56, { locale: 'en-US', currency: 'USD' }); // '$1,234.56'
	 * ```
	 *
	 * @see https://www.w3schools.com/jsref/jsref_tolocalestring.asp
	 * @category Format.currency
	 */
	currency: (value: number | bigint, options: { locale?: Intl.LocalesArgument; currency?: string } = {}): string => {
		const { locale = "pt-BR", currency = "BRL" } = options;

		if (typeof value !== "number" && typeof value !== "bigint") throw new Error("Value must be a number or bigint");

		// Troca o espaço não quebrável (\u00A0) por um espaço comum
		return value.toLocaleString(locale, { style: "currency", currency }).replace(/\u00A0/gu, " ");
	},

	/**
	 * Formats a number with exactly two decimal places, using the specified locale.
	 *
	 * @param value - The number to format.
	 * @param locale - The locale to use for formatting. Defaults to "default".
	 * @returns A string representing the formatted number.
	 *
	 * @example
	 * ```ts
	 * Format.number(123.456, "pt-BR"); // "123,46"
	 * Format.number(123, "pt-BR"); // "123,00"
	 * Format.number(1234.5, "en-US"); // "1,234.50"
	 * ```
	 *
	 * @see https://www.w3schools.com/jsref/jsref_tolocalestring.asp
	 * @category Format.number
	 */
	number: (value: number | bigint, locale: Intl.LocalesArgument = "default"): string => {
		if (typeof value !== "number" && typeof value !== "bigint") throw new Error("Value must be a number or bigint");

		return value.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
	},

	/**
	 * Abbreviates a number by adding a suffix based on its magnitude.
	 * The function supports numbers up to 1 decillion (1e33) and uses the following suffixes:
	 * - K for thousand (1e3)
	 * - M for million (1e6)
	 * - B for billion (1e9)
	 * - T for trillion (1e12)
	 * - Q for quadrillion (1e15)
	 * - Qi for quintillion (1e18)
	 * - S for sextillion (1e21)
	 * - Se for septillion (1e24)
	 * - O for octillion (1e27)
	 * - N for nonillion (1e30)
	 * - D for decillion (1e33)	 *
	 *
	 * @param value - The number to abbreviate.
	 * @param options - Options for abbreviation, including:
	 *   - `fractionDigits`: Number of decimal places to include in the abbreviated value.
	 *   - `removeEndZero`: Whether to remove trailing zeros after the decimal point.
	 * @returns A string representing the abbreviated number with a suffix.
	 *
	 * @example
	 * ```ts
	 * Format.abbreviateNumber(1_500); // '1.5K'
	 * Format.abbreviateNumber(2_000_000); // '2M'
	 * Format.abbreviateNumber(999_999); // '1M'
	 * Format.abbreviateNumber(-1_500); // '-1.5K'
	 * Format.abbreviateNumber(123_456_789, { fractionDigits: 1 }); // '123.5M'
	 * Format.abbreviateNumber(1e33, { removeEndZero: false }); // '1.00D'
	 * ```
	 *
	 * @see https://en.wikipedia.org/wiki/Metric_prefix
	 * @see https://en.wikipedia.org/wiki/Names_of_large_numbers
	 *
	 * @category Format.abbreviateNumber
	 */
	abbreviateNumber: (value: number | bigint, { fractionDigits = 2, removeEndZero = true } = {}): string => {
		if (typeof value !== "number" && typeof value !== "bigint") throw new Error("Value must be a number or bigint");

		const tiers = [
			{ threshold: 1e3, suffix: "K" }, // thousand
			{ threshold: 1e6, suffix: "M" }, // million
			{ threshold: 1e9, suffix: "B" }, // billion
			{ threshold: 1e12, suffix: "T" }, // trillion
			{ threshold: 1e15, suffix: "Q" }, // quadrillion
			{ threshold: 1e18, suffix: "Qi" }, // quintillion
			{ threshold: 1e21, suffix: "S" }, // sextillion
			{ threshold: 1e24, suffix: "Se" }, // septillion
			{ threshold: 1e27, suffix: "O" }, // octillion
			{ threshold: 1e30, suffix: "N" }, // nonillion
			{ threshold: 1e33, suffix: "D" }, // decillion
		];

		const num = Number(value);
		if (!Number.isFinite(num)) return String(value);

		const abs = Math.abs(num);
		let tier = tiers.findLastIndex(({ threshold }) => abs >= threshold);

		// Abaixo de mil: devolve o número como está
		if (tier === -1) return value.toString();

		let text = (abs / tiers[tier].threshold).toFixed(fractionDigits);

		// O arredondamento pode "estourar" a faixa (999.999K -> 1000.00K): sobe uma faixa
		if (Number(text) >= 1000 && tier < tiers.length - 1) {
			tier++;
			text = (abs / tiers[tier].threshold).toFixed(fractionDigits);
		}

		// Só remove zeros à direita da parte decimal; nunca de inteiros
		if (removeEndZero && text.includes(".")) {
			text = text.replace(/\.?0+$/, "");
		}

		return `${num < 0 ? "-" : ""}${text}${tiers[tier].suffix}`;
	},

	/**
	 * Removes all non-numeric characters from a string.
	 *
	 * @param {string} value The string to remove non-numeric characters from.
	 * @returns {string} The resulting string with only numeric characters.
	 *
	 * @example
	 * ```ts
	 * onlyNumbers('123abc'); // '123'
	 * onlyNumbers('abc'); // ''
	 * ```
	 * @category Format.onlyNumbers
	 */
	onlyNumbers: (value: string): string => String(value ?? "").replace(/\D/g, ""),

	/**
	 * Pads a number with leading zeros to match the number of digits in a given maximum value.
	 *
	 * @param {number} value The number to be padded with leading zeros.
	 * @param {number} refValue The reference value for determining the maximum length for adding leading zeros. eg: 90, 110, 999, 1000, etc.
	 *
	 *  @returns {string} the input number padded with leading zeros to match the number of digits in the maximum value.
	 *
	 * @example
	 * ```js
	 * Format.padZerosByRef(2, 90); // '02'
	 * Format.padZerosByRef(12, 110); // '012'
	 * ```
	 * @category Format.padZerosByRef
	 */
	padZerosByRef(value: number, refValue: number): string {
		const numDigits = String(Math.abs(Math.trunc(refValue))).length;
		return value.toString().padStart(numDigits, "0");
	},

	/**
	 * Capitalizes the first letter of the full name
	 * while maintaining lowercase for specified conjunctions.
	 *
	 * @param {string} name - The full name string to format.
	 * @returns {string} The formatted name in title case.
	 *
	 * @example
	 * ```ts
	 * titleCase('john doe de souza'); // 'John Doe de Souza'
	 * titleCase('maria da silva'); // 'Maria da Silva'
	 * ```
	 *
	 * @category Format.titleCase
	 */
	titleCase(name: string): string {
		if (!name.trim()) return "";

		const conjunctions = new Set(["do", "da", "dos", "das", "de", "e"]); // Common conjunctions to remain lowercase

		return name
			.trim()
			.toLowerCase()
			.split(/\s+/) // Split the name by whitespace
			.map((word, index) =>
				// Capitalize the first letter of the word if it's the first word or not a conjunction
				index === 0 || !conjunctions.has(word) ? word.charAt(0).toUpperCase() + word.slice(1) : word
			)
			.join(" "); // Join the words back into a string with spaces
	},

	/**
	 * Converts a string to a slug.
	 *
	 * @param str The string to convert.
	 * @returns The slugified string.
	 *
	 * @example
	 *
	 *
	 * ```ts
	 * Format.slugify('Hello, world!'); // 'hello-world'
	 * Format.slugify('Ação de Inverno!'); // 'acao-de-inverno'
	 * ```
	 *
	 * @category Format.slugify
	 */
	slugify(str: string): string {
		return String(str ?? "")
			.normalize("NFD")
			.replace(/[\u0300-\u036f]/g, "") // remove os acentos
			.toLowerCase()
			.replace(/[^a-z0-9]+/g, "-")
			.replace(/^-+|-+$/g, "");
	},

	/**
	 * Masks a substring of a string with a specified character.
	 *
	 * @param {string} value - The original string to mask.
	 * @param {string} [maskChar='*''] - The character to use for masking.
	 * @param {number} [startIndex=0] - The starting index of the substring to mask (inclusive).
	 * @param {number | null} [finalIndex=null] - The ending index of the substring to mask (exclusive). If null, masks until the end of the string.
	 * @returns {string} The masked string.

	 * @throws {Error} maskChar must be a single character
	 *
	 * @example
	 * ```js
	 * Format.maskIt('1234567890', '*', 2, 5); // '12***67890'
	 * Format.maskIt('1234567890', '#', 3); // '123#######'
	 * ```
	 *
	 * @category Format.maskIt
	 */
	maskIt(value: string, maskChar = "*", startIndex = 0, finalIndex: number | null = null): string {
		if (maskChar.length !== 1) {
			throw new Error("maskChar must be a single character");
		}

		const start = Math.trunc(startIndex);
		const end = Math.min(finalIndex == null ? value.length : Math.trunc(finalIndex), value.length);

		if (start < 0 || start > end) {
			throw new Error("Invalid start or final index");
		}

		return value.slice(0, start) + maskChar.repeat(end - start) + value.slice(end);
	},

	/**
	 * Masks a part of a string with a specified character.
	 *
	 * @param {string} text - The original string to mask.
	 * @param {string} [maskChar='*'] - The character to use for masking.
	 * @param {number} [visibleChars=1] - The number of visible characters in the masked part.
	 * @returns {string} The masked string.
	 * @throws {Error} maskChar must be a single character
	 *
	 * @example
	 * ```js
	 * maskItParts('Heliomar P. Marques', '*', 1); // 'H******* P. M******'
	 * maskItParts('+55 (11) 91888-0000', '#', 1); // '+5# (1#) 9####-0###'
	 * maskItParts('123.444.555-67', '_', 2); // '12_.44_.55_-67'
	 * ```
	 *
	 * @category Format.maskItParts
	 */
	maskItParts(text: string, maskChar = "*", visibleChars = 1): string {
		if (maskChar.length !== 1) {
			throw new Error("maskChar must be a single character");
		}

		const effectiveVisibleChars = visibleChars <= 0 ? 1 : visibleChars;

		return text.replace(/[\p{L}\p{N}]+/gu, (match) => {
			if (match.length <= effectiveVisibleChars) {
				return match;
			}

			const visiblePart = match.substring(0, effectiveVisibleChars);
			const maskedPart = maskChar.repeat(match.length - effectiveVisibleChars);
			return visiblePart + maskedPart;
		});
	},

	/**
	 * Truncates a given text to a maximum length and appends an ellipsis.
	 *
	 * @param {string} text - The text to truncate.
	 * @param {number} maxLength - The maximum allowed length of the text.
	 * @param {string} [ellipsis="..."] - The string to append to the end of the
	 *   truncated text.
	 * @returns {string} The truncated text.
	 *
	 * @throws {Error} If maxLength is less than or equal to the length of ellipsis.
	 *
	 * @example
	 * ```js
	 * truncate('Hello, world!', 5); // 'He...'
	 * truncate('Short text', 20); // 'Short text'
	 * ```
	 *
	 * @category Format.truncate
	 */
	truncate: (text: string, maxLength: number, ellipsis = "..."): string => {
		if (maxLength <= ellipsis.length) throw new Error("maxLength must be greater than ellipsis length");
		if (text.length <= maxLength) return text;

		return text.slice(0, maxLength - ellipsis.length) + ellipsis;
	},

	/**
	 * Interpolates a template with named or positional placeholders.
	 *
	 * **Named**: pass a single object. Placeholders are `{name}` or `{user.name}` (nested paths);
	 * spaces inside the braces are allowed (`{ name }`). Only the object's own properties are read.
	 * Unused keys are ignored.
	 *
	 * **Positional**: pass the values as arguments. Placeholders are `{0}`, `{1}`, ...
	 *
	 * @param template - The template string.
	 * @param values - An object with the named values, or the positional values.
	 * @returns The interpolated string.
	 *
	 * @throws {Error} Named: if a placeholder is missing from the object or its value is `null`/`undefined`.
	 * @throws {Error} Positional: if an index is out of range, or if values are given but the template has no placeholders.
	 *
	 * @example
	 * ```ts
	 * // Named
	 * Format.interpolate('Hello, {name}!', { name: 'John' }); // 'Hello, John!'
	 * Format.interpolate('{user.name} is {user.age} years old', { user: { name: 'Ana', age: 30 } }); // 'Ana is 30 years old'
	 * Format.interpolate('Hi, { name }!', { name: 'John', unused: 1 }); // 'Hi, John!'
	 * Format.interpolate('Hello, {name}!', {}); // throws: Placeholder "name" not found in values
	 *
	 * // Positional
	 * Format.interpolate('The sum of {0} and {1} is {2}.', 1, 2, 3); // 'The sum of 1 and 2 is 3.'
	 * ```
	 *
	 * @category Format.interpolate
	 */
	interpolate: _interpolate,
};
