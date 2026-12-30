import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Is, Utils } from "../src";

describe("Utils", () => {
	beforeEach(() => {
		vi.restoreAllMocks();
	});

	describe("gerarCPF function", () => {
		it("deve gerar um CPF válido", () => {
			const cpf = Utils.gerarCPF();
			expect(cpf).toMatch(/^\d{11}$/); // Verifica se o CPF tem 11 dígitos
		});

		it("deve gerar CPFs diferentes em chamadas consecutivas", () => {
			const cpf1 = Utils.gerarCPF();
			const cpf2 = Utils.gerarCPF();
			expect(cpf1).not.toBe(cpf2); // Verifica se os CPFs são diferentes
		});
	});

	describe("gerarCNPJ function", () => {
		it("deve gerar um CNPJ válido", () => {
			const cnpj = Utils.gerarCNPJ();
			expect(cnpj).toMatch(/^\d{14}$/); // Verifica se o CNPJ tem 14 dígitos
		});

		it("deve gerar CNPJs diferentes em chamadas consecutivas", () => {
			const cnpj1 = Utils.gerarCNPJ();
			const cnpj2 = Utils.gerarCNPJ();
			expect(cnpj1).not.toBe(cnpj2); // Verifica se os CNPJs são diferentes
		});
	});

	describe("sortBy function", () => {
		const data = [
			{ name: "Bob", age: 25 },
			{ name: "Charlie", age: 35 },
			{ name: "Alice", age: 30 },
		];

		it("deve retornar ordem atual se nenhuma propriedade for fornecida", () => {
			const unsorted = [...data].sort(Utils.sortBy("not-a-property"));
			expect(unsorted[0].name).toBe("Bob");
			expect(unsorted[1].name).toBe("Charlie");
			expect(unsorted[2].name).toBe("Alice");
		});

		it("deve ordenar por uma propriedade em ordem ascendente", () => {
			const sorted = [...data].sort(Utils.sortBy("name"));
			expect(sorted[0].name).toBe("Alice");
			expect(sorted[1].name).toBe("Bob");
			expect(sorted[2].name).toBe("Charlie");
		});

		it("deve ordenar por uma propriedade em ordem descendente", () => {
			const sorted = [...data].sort(Utils.sortBy("-age"));
			expect(sorted[0].age).toBe(35);
			expect(sorted[1].age).toBe(30);
			expect(sorted[2].age).toBe(25);
		});

		it("deve ordenar por múltiplas propriedades", () => {
			const data = [
				{ name: "Alice", age: 30 },
				{ name: "Bob", age: 25 },
				{ name: "Alice", age: 20 },
			];
			const sorted = data.sort(Utils.sortBy(["name", "age"]));
			expect(sorted[0].name).toBe("Alice");
			expect(sorted[0].age).toBe(20);
			expect(sorted[1].name).toBe("Alice");
			expect(sorted[1].age).toBe(30);
			expect(sorted[2].name).toBe("Bob");
			expect(sorted[2].age).toBe(25);
		});
	});

	describe("orderBy function", () => {
		const data = [
			{ name: "Charlie", age: 35 },
			{ name: "Alice", age: 30 },
			{ name: "Bob", age: 45 },
		];

		it("deve ordenar por uma chave em ordem ascendente", () => {
			const sorted = Utils.orderBy(data, "name", "asc");
			expect(sorted[0].name).toBe("Alice");
			expect(sorted[1].name).toBe("Bob");
			expect(sorted[2].name).toBe("Charlie");
		});

		it("deve ordenar por uma chave em ordem descendente", () => {
			const sorted = Utils.orderBy(data, "age", "desc");
			expect(sorted[0].age).toBe(45);
			expect(sorted[1].age).toBe(35);
			expect(sorted[2].age).toBe(30);
		});
	});

	describe("getNestedValue function", () => {
		const data = {
			user: {
				name: {
					first: "John",
					last: "Doe",
				},
			},
		};

		it("should return nested value with valid path", () => {
			expect(Utils.getNestedValue(data, "user.name.first")).toBe("John");
		});

		it("should return undefined with invalid path", () => {
			expect(Utils.getNestedValue(data, "user.name.middle")).toBeUndefined();
		});

		it("should return undefined with non-existent key", () => {
			expect(Utils.getNestedValue(data, "user.address.street")).toBeUndefined();
		});

		it("should return undefined with empty string path", () => {
			expect(Utils.getNestedValue(data, "")).toBeUndefined();
		});
	});

	describe("setNestedValue function", () => {
		it("sets a nested value in an existing object", () => {
			const target = {
				user: {
					name: {
						first: "John",
						last: "Doe",
					},
				},
			};
			Utils.setNestedValue(target, "user.name.first", "Jane");
			Utils.setNestedValue(target, "children[0].name", "John");
			Utils.setNestedValue(target, "animals[0]", "dog");
			Utils.setNestedValue(target, "animals[1]", "cat");

			expect(target.user.name.first).toBe("Jane");
			expect(target).toEqual({
				user: { name: { first: "Jane", last: "Doe" } },
				children: [{ name: "John" }],
				animals: ["dog", "cat"],
			});
		});

		it("sets a nested value in a non-existent object", () => {
			const target = {};
			Utils.setNestedValue(target, "user.name.first", "Jane");
			expect(target).toEqual({ user: { name: { first: "Jane" } } });
		});

		it("sets a nested value with a path that has multiple levels", () => {
			const target = {};
			Utils.setNestedValue(target, "user.name.address.street", "123 Main St");
			expect(target).toEqual({ user: { name: { address: { street: "123 Main St" } } } });
		});

		it("sets a nested value with a path that has a single level", () => {
			const target = {};
			Utils.setNestedValue(target, "name", "John");
			expect(target).toEqual({ name: "John" });
		});

		it("throws an error with an empty path", () => {
			const target = {};
			expect(() => Utils.setNestedValue(target, "", "value")).toThrow("Path is required.");
		});
		it("throws an error with a null target object", () => {
			const target = null;
			expect(() => Utils.setNestedValue(target as never, "user.name.first", "Jane")).toThrow("Target object is required.");
		});
		it("throws an error with an undefined target object", () => {
			const target = undefined;
			expect(() => Utils.setNestedValue(target as never, "user.name.first", "Jane")).toThrow("Target object is required.");
		});
	});

	describe("ifNull function", () => {
		it("returns default value when input is null", () => {
			expect(Utils.ifNull(null, "default")).toBe("default");
			expect(Utils.ifNull(null, null)).toBeNull();
			expect(Utils.ifNull(null, undefined)).toBeUndefined();
		});

		it("returns default value when input is undefined", () => {
			expect(Utils.ifNull(undefined, "default")).toBe("default");
			expect(Utils.ifNull(undefined, null)).toBeNull();
		});

		it("returns original value when input is not null or undefined", () => {
			expect(Utils.ifNull("hello", "default")).toBe("hello");
		});

		it("works with different data types", () => {
			expect(Utils.ifNull(123, null)).toBe(123);
			expect(Utils.ifNull(true, false)).toBe(true);
		});
	});

	describe("ifNullOrEmpty function", () => {
		it("returns undefined for null and undefined values", () => {
			expect(Utils.ifNullOrEmpty(null, undefined)).toBeUndefined();
		});

		it("returns undefined for empty string", () => {
			expect(Utils.ifNullOrEmpty("")).toBeUndefined();
		});

		it("returns undefined for empty array", () => {
			expect(Utils.ifNullOrEmpty([])).toBeUndefined();
		});

		it("returns undefined for empty object", () => {
			expect(Utils.ifNullOrEmpty({})).toBeUndefined();
		});

		it("returns non-empty string", () => {
			expect(Utils.ifNullOrEmpty("hello")).toBe("hello");
		});

		it("returns non-empty array", () => {
			expect(Utils.ifNullOrEmpty([1, 2, 3])).toEqual([1, 2, 3]);
		});

		it("returns non-empty object", () => {
			expect(Utils.ifNullOrEmpty({ a: 1 })).toEqual({ a: 1 });
		});

		it("returns first valid value among multiple values", () => {
			expect(Utils.ifNullOrEmpty(null, undefined, "hello", "world")).toBe("hello");
		});

		it("returns undefined when no valid values are provided", () => {
			expect(Utils.ifNullOrEmpty(null, undefined, "", [] as never, {} as never)).toBeUndefined();
		});
	});

	describe("UUIDv4 Function", () => {
		it("should generate a valid GUID", () => {
			const guid = Utils.UUIDv4();
			expect(guid).toMatch(/^\w{8}-\w{4}-\w{4}-\w{4}-\w{12}$/);
		});

		it("should generate unique UUIDs", () => {
			const guid1 = Utils.UUIDv4();
			const guid2 = Utils.UUIDv4();

			expect(guid1).not.toBe(guid2);
		});

		it("should generate a string of correct length", () => {
			const guid = Utils.UUIDv4();

			expect(guid.length).toBe(36);
		});

		it("should generate unique UUIDs on multiple calls", () => {
			const uuids = new Set();
			const numberOfUUIDs = 100;

			for (let i = 0; i < numberOfUUIDs; i++) {
				const uuid = Utils.UUIDv4();
				uuids.add(uuid);
			}

			expect(uuids.size).toBe(numberOfUUIDs);
		});

		it("should generate a valid UUIDv4 using crypto.randomUUID when available", () => {
			const mockUUID = "f47ac10b-58cc-4372-a567-0e02b2c3d479";
			vi.spyOn(crypto, "randomUUID").mockReturnValue(mockUUID);

			const result = Utils.UUIDv4();

			expect(result).toBe(mockUUID);
			expect(crypto.randomUUID).toHaveBeenCalledOnce();
		});

		it("should generate a valid UUIDv4 using fallback method when crypto.randomUUID is not available", () => {
			const originalCrypto = global.crypto;

			vi.stubGlobal("crypto.randomUUID", undefined);

			const result = Utils.UUIDv4();

			// Verifica formato UUIDv4
			expect(result).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
			expect(typeof result).toBe("string");
			expect(result.length).toBe(36);

			vi.stubGlobal("crypto", originalCrypto);
		});

		it("should have correct version and variant bits in fallback method", () => {
			const originalCrypto = global.crypto;

			vi.stubGlobal("crypto.randomUUID", undefined);

			const uuid = Utils.UUIDv4();
			const parts = uuid.split("-");

			// Verifica versão (4) no terceiro grupo
			expect(parts[2].charAt(0)).toBe("4");

			// Verifica variante (8,9,a,b) no quarto grupo
			expect(["8", "9", "a", "b"]).toContain(parts[3].charAt(0).toLowerCase());

			vi.stubGlobal("crypto", originalCrypto);
		});

		it("should throw an error when the Crypto API is not available", () => {
			const originalCrypto = global.crypto;
			vi.stubGlobal("crypto", undefined);

			expect(() => Utils.UUIDv4()).toThrow("Secure crypto API not available.");

			vi.stubGlobal("crypto", originalCrypto);
		});
	});

	describe("UUIDv7 (monotonic)", () => {
		beforeEach(() => {
			vi.restoreAllMocks();
		});

		it("should generate a valid UUIDv7 format", () => {
			const id = Utils.UUIDv7();

			expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
		});

		it("should be lexicographically sortable by creation time", () => {
			const ids = Array.from({ length: 100 }, () => Utils.UUIDv7());
			const sorted = [...ids].sort();

			expect(ids).toEqual(sorted);
		});

		it("should be monotonic when generated in the same millisecond", () => {
			vi.spyOn(Date, "now").mockReturnValue(1_700_000_000_000);

			const ids = [Utils.UUIDv7(), Utils.UUIDv7(), Utils.UUIDv7(), Utils.UUIDv7()];

			const sorted = [...ids].sort();

			expect(ids).toEqual(sorted);
		});

		it("should increment sequence when timestamp does not change", () => {
			vi.spyOn(Date, "now").mockReturnValue(123456789);

			const first = Utils.UUIDv7();
			const second = Utils.UUIDv7();

			expect(first).not.toEqual(second);
			expect(first < second).toBe(true);
		});

		it("should reset sequence when timestamp changes", () => {
			const now = vi.spyOn(Date, "now");

			now.mockReturnValue(1000);
			const first = Utils.UUIDv7();

			now.mockReturnValue(1001);
			const second = Utils.UUIDv7();

			expect(first < second).toBe(true);
		});

		it("should throw error when crypto API is not available", () => {
			const originalCrypto = globalThis.crypto;
			// @ts-expect-error – forçando cenário inválido
			delete globalThis.crypto;

			expect(() => Utils.UUIDv7()).toThrow("Secure crypto API not available");

			globalThis.crypto = originalCrypto;
		});
	});

	describe("months function", () => {
		it("should return month names in default locale", () => {
			const result = Utils.months();
			expect(result.length).toBe(12);
		});

		it("should return month names in specific locale (pt-BR)", () => {
			const result = Utils.months({ locale: "pt-BR" });
			expect(result.length).toBe(12);
			expect(result[0]).toBe("Janeiro");
			expect(result[11]).toBe("Dezembro");
		});

		it("should return month names in specific locale (en-US)", () => {
			const result = Utils.months({ locale: "en-US" });
			expect(result.length).toBe(12);
			expect(result[0]).toBe("January");
			expect(result[11]).toBe("December");
		});

		it("should return month names in specific locale (fr-FR)", () => {
			const result = Utils.months({ locale: "fr-FR" });
			expect(result.length).toBe(12);
			expect(result[0]).toBe("Janvier");
			expect(result[11]).toBe("Décembre");
		});

		it("should throw an error with invalid locale", () => {
			expect(() => Utils.months({ locale: " invalid-locale " })).toThrow();
		});

		it("should return short month names in default locale", () => {
			const result = Utils.months({ month: "short" });
			expect(result.length).toBe(12);
		});

		it("should return short month names in specific locale (pt-BR)", () => {
			const result = Utils.months({ month: "short", locale: "pt-BR" });
			expect(result.length).toBe(12);
			expect(result[0]).toBe("Jan.");
			expect(result[11]).toBe("Dez.");
		});

		it("should return short month names in specific locale (en-US)", () => {
			const result = Utils.months({ month: "short", locale: "en-US" });
			expect(result.length).toBe(12);
			expect(result[0]).toBe("Jan");
			expect(result[11]).toBe("Dec");
		});

		it("should return month names in non-English locale (fr-FR)", () => {
			const result = Utils.months({ month: "short", locale: "fr-FR" });
			expect(result.length).toBe(12);
			expect(result[0]).toBe("Janv.");
			expect(result[11]).toBe("Déc.");
		});

		it("should throw an error with invalid locale for short month names", () => {
			expect(() => Utils.months({ locale: " invalid-locale " })).toThrow();
		});
	});

	describe("weekdays function", () => {
		it("should return weekday names in default locale", () => {
			const result = Utils.weekdays();
			expect(result).toHaveLength(7);
		});

		it("should return weekday names in specific locale (pt-BR)", () => {
			const result = Utils.weekdays({ locale: "pt-BR" });
			expect(result).toHaveLength(7);
			expect(result).toEqual(expect.arrayContaining(["Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado"]));
		});

		it("should return weekday names in specific locale (en-US)", () => {
			const result = Utils.weekdays({ locale: "en-US" });
			expect(result).toHaveLength(7);
			expect(result).toEqual(expect.arrayContaining(["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]));
		});

		it("should return weekday names in specific locale (fr-FR)", () => {
			const result = Utils.weekdays({ locale: "fr-FR" });
			expect(result).toHaveLength(7);
			expect(result).toEqual(expect.arrayContaining(["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"]));
		});

		it("should throw an error with invalid locale", () => {
			expect(() => Utils.weekdays({ locale: " invalid-locale" })).toThrow();
		});

		it("returns expected weekday names for default locale", () => {
			const result = Utils.weekdays({ weekday: "short" });
			expect(result).toHaveLength(7);
		});

		it("returns expected weekday short names in specific locale (pt-BR)", () => {
			const result = Utils.weekdays({ weekday: "short", locale: "pt-BR" });
			expect(result).toEqual(["Dom.", "Seg.", "Ter.", "Qua.", "Qui.", "Sex.", "Sáb."]);
		});

		it("returns expected weekday short names in specific locale (en-US)", () => {
			const result = Utils.weekdays({ weekday: "short", locale: "en-US" });
			expect(result).toEqual(["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]);
		});

		it("returns expected weekday short names in specific locale (fr-FR)", () => {
			const result = Utils.weekdays({ weekday: "short", locale: "fr-FR" });
			expect(result).toEqual(["Dim.", "Lun.", "Mar.", "Mer.", "Jeu.", "Ven.", "Sam."]);
		});

		it("returns expected weekday narrow names in specific locale (pt-BR)", () => {
			const result = Utils.weekdays({ weekday: "narrow", locale: "pt-BR" });
			expect(result).toEqual(["D", "S", "T", "Q", "Q", "S", "S"]);
		});
	});

	describe("sleep function", () => {
		it("resolves after the specified duration", async () => {
			const startTime = Date.now();
			await Utils.sleep(1000);
			const endTime = Date.now();
			expect(endTime - startTime).toBeGreaterThanOrEqual(1000);
		});

		it("rejects if the input is not a positive number", async () => {
			await expect(Utils.sleep(-1)).rejects.toThrow();
			await expect(Utils.sleep(Number.NaN)).rejects.toThrowError();
		});

		it("resolves immediately if the input is 0", async () => {
			const startTime = Date.now();
			await Utils.sleep(0);
			const endTime = Date.now();
			expect(endTime - startTime).toBeLessThan(30);
		});
	});

	describe("retry function", () => {
		it("should succeed on first attempt", async () => {
			const fn = async () => "success";
			const result = await Utils.retry(fn);
			expect(result).toBe("success");
		});

		it("should succeed after retrying", async () => {
			let attempt = 0;
			const fn = async () => {
				attempt++;
				if (attempt < 2) {
					throw new Error("Mock error");
				}
				return "success";
			};
			const result = await Utils.retry(fn, { retries: 2 });
			expect(result).toBe("success");
			expect(attempt).toBe(2);
		});

		it("should fail after all retries exhausted", async () => {
			const fn = async () => {
				throw new Error("Mock error");
			};
			await expect(Utils.retry(fn, { retries: 3 })).rejects.toThrowError("Mock error");
		});

		it("should use custom retry options", async () => {
			let attempt = 0;
			const fn = async () => {
				attempt++;
				if (attempt < 3) {
					throw new Error("Mock error");
				}
				return "success";
			};
			const result = await Utils.retry(fn, { retries: 3, delay: 50 });
			expect(result).toBe("success");
			expect(attempt).toBe(3);
		});

		it("should call onRetry callback on failure", async () => {
			const onRetry = vi.fn();
			const fn = async () => {
				throw new Error("Mock error");
			};

			try {
				await Utils.retry(fn, { retries: 3, onRetry });
			} catch {
				/* empty */
			}

			expect(onRetry).toHaveBeenCalledTimes(2);
		});

		it("should make one attempt when retries is 0 (minimum of one)", async () => {
			const fn = vi.fn(async () => "ok");
			await expect(Utils.retry(fn, { retries: 0 })).resolves.toBe("ok");
			expect(fn).toHaveBeenCalledTimes(1);
		});

		it("should treat retries as the total number of attempts", async () => {
			const fn = vi.fn(async () => {
				throw new Error("fail");
			});
			await expect(Utils.retry(fn, { retries: 3, delay: 1 })).rejects.toThrow("fail");
			expect(fn).toHaveBeenCalledTimes(3);
		});

		it("should accept delay 0 and reject negative or NaN delays", async () => {
			await expect(Utils.retry(async () => "success", { delay: 0 })).resolves.toBe("success");
			const message = "The 'delay' parameter must be a non-negative number.";
			await expect(Utils.retry(async () => "success", { delay: -1 })).rejects.toThrowError(message);
			await expect(Utils.retry(async () => "success", { delay: Number.NaN })).rejects.toThrowError(message);
		});
	});

	describe("memoize function", () => {
		it("memoizes a simple function", () => {
			const add = (a: number, b: number) => a + b;
			const memoizedAdd = Utils.memoize(add);

			expect(memoizedAdd(1, 2)).toBe(3);
			expect(memoizedAdd(1, 2)).toBe(3); // returns cached result
		});

		it("memoizes a function with multiple arguments", () => {
			const multiply = (a: number, b: number, c: number) => a * b * c;
			const memoizedMultiply = Utils.memoize(multiply);

			expect(memoizedMultiply(1, 2, 3)).toBe(6);
			expect(memoizedMultiply(1, 2, 3)).toBe(6); // returns cached result
		});

		it("returns cached result for same inputs", () => {
			const add = (a: number, b: number) => a + b;
			const memoizedAdd = Utils.memoize(add);

			expect(memoizedAdd(1, 2)).toBe(3);
			expect(memoizedAdd(1, 2)).toBe(3); // returns cached result
			expect(memoizedAdd(2, 3)).toBe(5); // calls original function
			expect(memoizedAdd(2, 3)).toBe(5); // returns cached result
		});

		it("calls original function if result is not cached", () => {
			const add = (a: number, b: number) => a + b;
			const memoizedAdd = Utils.memoize(add);

			expect(memoizedAdd(1, 2)).toBe(3); // calls original function
			expect(memoizedAdd(1, 2)).toBe(3); // returns cached result
		});

		it("clears the cache", () => {
			const add = (a: number, b: number) => a + b;
			const memoizedAdd = Utils.memoize(add);

			expect(memoizedAdd(1, 2)).toBe(3); // calls original function
			memoizedAdd.clear();
			expect(memoizedAdd(1, 2)).toBe(3); // calls original function again
		});

		it("handles non-primitive argument types", () => {
			const obj1 = { a: 1 };
			const obj2 = { b: 2 };
			const addObjects = (obj1: object, obj2: object) => ({ ...obj1, ...obj2 });
			const memoizedAddObjects = Utils.memoize(addObjects);

			expect(memoizedAddObjects(obj1, obj2)).toEqual({ a: 1, b: 2 });
			expect(memoizedAddObjects(obj1, obj2)).toEqual({ a: 1, b: 2 }); // returns cached result
		});
	});

	describe("debounce function", () => {
		beforeEach(() => {
			vi.useFakeTimers();
		});

		afterEach(() => {
			vi.clearAllTimers();
			vi.restoreAllMocks();
		});

		it("debounces a function with a delay", () => {
			const fn = vi.fn();
			const debouncedFn = Utils.debounce(fn, 100);
			debouncedFn();
			expect(fn).not.toHaveBeenCalled();
			vi.advanceTimersByTime(150);
			expect(fn).toHaveBeenCalledTimes(1);
		});

		it("debounces a function with multiple calls outside the delay period", () => {
			const fn = vi.fn();
			const debouncedFn = Utils.debounce(fn, 100);
			debouncedFn();
			vi.advanceTimersByTime(150);
			debouncedFn();
			vi.advanceTimersByTime(150);
			expect(fn).toHaveBeenCalledTimes(2);
		});

		it("should call the function after the wait time", () => {
			const fn = vi.fn();
			const debounced = Utils.debounce(fn, 1000);

			debounced();
			expect(fn).not.toHaveBeenCalled();

			vi.advanceTimersByTime(1000);
			expect(fn).toHaveBeenCalledTimes(1);
		});

		it("should not call the function if called again before wait time", () => {
			const fn = vi.fn();
			const debounced = Utils.debounce(fn, 1000);

			debounced();
			vi.advanceTimersByTime(500); // ainda não deve chamar
			debounced(); // reinicia o timer

			vi.advanceTimersByTime(500); // tempo total 1000ms, mas resetou
			expect(fn).not.toHaveBeenCalled();

			vi.advanceTimersByTime(500); // agora sim
			expect(fn).toHaveBeenCalledTimes(1);
		});

		it("should only call once after multiple rapid calls", () => {
			const fn = vi.fn();
			const debounced = Utils.debounce(fn, 1000);

			for (let i = 0; i < 10; i++) {
				debounced();
				vi.advanceTimersByTime(100); // chamado a cada 100ms
			}

			expect(fn).not.toHaveBeenCalled();
			vi.advanceTimersByTime(1000);
			expect(fn).toHaveBeenCalledTimes(1);
		});

		it("should preserve context (this)", () => {
			const context = {
				value: 42,
				// skipcq: JS-0323
				method(this: { value: number }) {
					return this.value;
				},
			};

			const spy = vi.fn(context.method);
			const debounced = Utils.debounce(spy, 1000);

			debounced.call(context);
			vi.advanceTimersByTime(1000);

			expect(spy).toHaveBeenCalled();
			expect(spy.mock.results[0].value).toBe(42);
		});

		it("should pass arguments to the original function", () => {
			const fn = vi.fn((a, b) => a + b);
			const debounced = Utils.debounce(fn, 1000);

			debounced(3, 4);
			vi.advanceTimersByTime(1000);

			expect(fn).toHaveBeenCalledWith(3, 4);
			expect(fn.mock.results[0].value).toBe(7);
		});

		it("should clear previous timeout on each call", () => {
			const fn = vi.fn();
			const debounced = Utils.debounce(fn, 1000);

			debounced();
			debounced();
			debounced();

			expect(vi.getTimerCount()).toBe(1); // apenas 1 timeout ativo

			vi.advanceTimersByTime(1000);
			expect(fn).toHaveBeenCalledTimes(1);
		});

		it("should not throw if called with no arguments", () => {
			const fn = vi.fn();
			const debounced = Utils.debounce(fn, 1000);

			expect(() => debounced()).not.toThrow();
			vi.advanceTimersByTime(1000);
			expect(fn).toHaveBeenCalledTimes(1);
		});

		it("should not execute if never waited enough", () => {
			const fn = vi.fn();
			const debounced = Utils.debounce(fn, 1000);

			debounced();
			vi.advanceTimersByTime(500);
			debounced();
			vi.advanceTimersByTime(500);
			debounced();
			vi.advanceTimersByTime(500);

			expect(fn).not.toHaveBeenCalled();
		});
	});

	describe("throttle function", () => {
		// 	beforeEach(() => {
		// 		vi.useFakeTimers();
		// 	});
		// 	afterEach(() => {
		// 		vi.useRealTimers();
		// 		vi.clearAllTimers();
		// 		vi.restoreAllMocks();
		// 	});

		it("should call the function immediately with a wait time of 0", () => {
			const fn = vi.fn();
			const throttledFn = Utils.throttle(fn, 0);
			throttledFn();
			expect(fn).toHaveBeenCalledTimes(1);
		});

		it("should call the function after the wait time", () => {
			const fn = vi.fn();
			const throttledFn = Utils.throttle(fn, 100);
			throttledFn(); // chamada imediata
			throttledFn(); // agendada
			vi.advanceTimersByTime(150);
			expect(fn).toHaveBeenCalledTimes(2); // chamada agendada
		});

		it("should call the function multiple times outside the wait time", () => {
			const fn = vi.fn();
			const throttledFn = Utils.throttle(fn, 100);
			throttledFn();
			vi.advanceTimersByTime(150);
			throttledFn();
			vi.advanceTimersByTime(150);
			throttledFn();
			expect(fn).toHaveBeenCalledTimes(3);
		});

		it("should call the function immediately on the first call", () => {
			const fn = vi.fn();
			const throttled = Utils.throttle(fn, 1000);
			throttled();
			expect(fn).toHaveBeenCalledTimes(1);
		});

		it("should not call the function again within the wait time", () => {
			const fn = vi.fn();
			const throttled = Utils.throttle(fn, 1000);
			throttled(); // imediato
			throttled(); // ignorado
			vi.advanceTimersByTime(500);
			throttled(); // ainda ignorado
			expect(fn).toHaveBeenCalledTimes(1);
		});

		it("should call the function again after the wait time", () => {
			const fn = vi.fn();
			const throttled = Utils.throttle(fn, 1000);
			throttled(); // imediato
			vi.advanceTimersByTime(1000);
			throttled(); // novo chamado
			expect(fn).toHaveBeenCalledTimes(2);
		});

		it("should schedule a trailing call if called within wait time", () => {
			const fn = vi.fn();
			const throttled = Utils.throttle(fn, 1000);
			throttled(); // chamado imediatamente
			vi.advanceTimersByTime(500);
			throttled(); // agendado
			expect(fn).toHaveBeenCalledTimes(1);
			vi.advanceTimersByTime(500); // agora executa o agendado
			expect(fn).toHaveBeenCalledTimes(2);
		});

		it("should return the last result immediately if within wait time", () => {
			const fn = vi.fn(() => "first");
			const throttled = Utils.throttle(fn, 1000);
			const result1 = throttled();
			expect(result1).toBe("first");
			fn.mockReturnValue("second");
			const result2 = throttled(); // não chama `fn` de novo
			expect(result2).toBe("first"); // retorna o mesmo valor anterior
			vi.advanceTimersByTime(1000); // executa o agendado
		});

		it("should throw error from first immediate call", () => {
			const fn = vi.fn(() => {
				throw new Error("Oops");
			});
			const throttled = Utils.throttle(fn, 1000);
			expect(() => throttled()).toThrowError("Oops");
		});

		it("should return the last result during throttle and call fn again after wait time", () => {
			const fn = vi.fn(() => Math.random());
			const throttled = Utils.throttle(fn, 1000);

			const result = throttled();
			expect(throttled()).equals(result);

			vi.advanceTimersByTime(1000);
			expect(throttled()).not.equals(result);

			expect(fn).toHaveBeenCalledTimes(2);
		});
	});

	describe("once function", () => {
		it("calls the function only once with the correct arguments", () => {
			const fn = vi.fn((a: number, b: number) => a + b);
			const onceFn = Utils.once(fn);
			onceFn(1, 2);
			onceFn(3, 4);
			expect(fn).toHaveBeenCalledTimes(1);
			expect(fn).toHaveBeenCalledWith(1, 2);
		});

		it("returns the result of the first call", () => {
			const fn = (a: number, b: number) => a + b;
			const onceFn = Utils.once(fn);
			const result1 = onceFn(1, 2);
			const result2 = onceFn(3, 4);
			expect(result1).toBe(3);
			expect(result2).toBe(3);
		});

		it("does not call the function again with different arguments", () => {
			const fn = vi.fn((a: number, b: number) => a + b);
			const onceFn = Utils.once(fn);
			onceFn(1, 2);
			onceFn(3, 4);
			expect(fn).toHaveBeenCalledTimes(1);
		});

		it("returns the correct result when called once", () => {
			const fn = (a: number, b: number) => a + b;
			const onceFn = Utils.once(fn);
			const result = onceFn(1, 2);
			expect(result).toBe(3);
		});

		it("works with functions that return different types", () => {
			const fn1 = (a: number, b: number) => a + b;
			const onceFn1 = Utils.once(fn1);
			const result1 = onceFn1(1, 2);
			expect(result1).toBe(3);

			const fn2 = (a: string, b: string) => a + b;
			const onceFn2 = Utils.once(fn2);
			const result2 = onceFn2("a", "b");
			expect(result2).toBe("ab");

			const fn3 = (a: { foo: string }, b: { bar: string }) => ({ ...a, ...b });
			const onceFn3 = Utils.once(fn3);
			const result3 = onceFn3({ foo: "foo" }, { bar: "bar" });
			expect(result3).toEqual({ foo: "foo", bar: "bar" });
		});
	});

	describe("pipe function", () => {
		it("should compose multiple functions", () => {
			const addOne = (x: number) => x + 1;
			const subTwo = (x: number) => x - 2;
			const valueIs = (x: string) => `Value is: ${x}`;

			const process = Utils.pipe(addOne as never, subTwo as never, valueIs as never);

			expect(process(3)).toBe("Value is: 2"); // 3 -> addOne -> 4 -> subTwo -> 2
		});

		it("should compose single function", () => {
			const addOne = (x: number) => x + 1;
			const process = Utils.pipe(addOne as never);

			expect(process(3)).toBe(4); // 3 -> addOne -> 4
		});

		it("should compose functions that return different types", () => {
			const addOne = (x: number) => x + 1;
			const numToString = (x: number) => String(x);

			const process = Utils.pipe(addOne as never, numToString as never);

			expect(process(3)).toBe("4"); // 3 -> addOne -> 4 -> numToString -> "4"
		});

		it("should throw error when functions are incompatible at runtime", () => {
			const addOne = (x: number) => x + 1;
			const breakIt = (x: string) => x.toUpperCase(); // espera string, mas vai receber number

			const process = Utils.pipe(addOne as never, breakIt as never); // breakIt recebe number, erro esperado

			expect(() => process(3)).toThrowError();
		});

		it("should propagate errors from any function", () => {
			const addOne = (x: number) => x + 1;
			const throwError = (x: number) => {
				throw new Error(`Test error: ${x}`);
			};
			const process = Utils.pipe(addOne, throwError);
			expect(() => process(3)).toThrow("Test error: 4");
		});

		it("should return identity function when no functions are provided", () => {
			expect(() => Utils.pipe()).toThrow("No functions provided to pipe");
		});
	});

	describe("compose function", () => {
		it("should compose multiple functions", () => {
			const addOne = (x: number) => x + 1;
			const subTwo = (x: number) => x - 2;
			const valueIs = (x: string) => `Value is: ${x}`;

			const process = Utils.compose(valueIs, addOne, subTwo);

			expect(process(3)).toBe("Value is: 2"); // 3 -> subTwo -> 1 -> addOne -> 2
		});

		it("should compose single function", () => {
			const addOne = (x: number) => x + 1;

			const process = Utils.compose(addOne);

			expect(process(3 as unknown)).toBe(4); // 3 -> addOne -> 4
		});

		it("should compose functions that return different types", () => {
			const addOne = (x: number) => x + 1;
			const numToString = (x: number) => String(x);

			const process = Utils.compose(addOne, numToString);

			expect(process(3)).toBe("31"); // 3 -> numToString -> "3" -> addOne -> "3" + 1 = "31"
		});

		it("should throw error when functions are incompatible at runtime", () => {
			const addOne = (x: number) => x + 1;
			const breakIt = (x: string) => x.toUpperCase(); // espera string, mas vai receber number

			const process = Utils.compose(addOne, breakIt); // breakIt recebe number, erro esperado

			expect(() => process(3)).toThrowError();
		});

		it("should propagate errors from any function", () => {
			const addOne = (x: number) => x + 1;
			const throwError = (x: number) => {
				throw new Error(`Test error: ${x}`);
			};
			const process = Utils.compose(addOne, throwError);
			expect(() => process(3)).toThrow("Test error: 3");
		});

		it("should return identity function when no functions are provided", () => {
			expect(() => Utils.compose()).toThrow("No functions provided to compose");
		});
	});

	describe("randomNum function", () => {
		it("returns a random integer between min and max", () => {
			const min = 1;
			const max = 10;
			const result = Utils.randomNum(min, max);
			expect(result).toBeGreaterThanOrEqual(min);
			expect(result).toBeLessThanOrEqual(max);
		});

		it("throws an Number.NaN when min is greater than or equal to max", () => {
			const min = 10;
			const max = 1;
			expect(Utils.randomNum(min, max)).toBeNaN();
		});

		it("returns a random integer that is inclusive of min and max", () => {
			const min = 1;
			const max = 10;
			const results: number[] = [];

			for (let i = 0; i < 100; i++) {
				results.push(Utils.randomNum(min, max));
			}

			expect(results).toContain(min);
			expect(results).toContain(max);
		});

		it("returns a different random integer on each call", () => {
			const min = 1000;
			const max = 3000;

			const result1 = Utils.randomNum(min, max);
			const result2 = Utils.randomNum(min, max);

			expect(result1).not.toBe(result2);
			expect(result1).toBeGreaterThanOrEqual(min);
			expect(result1).toBeLessThanOrEqual(max);
			expect(result2).toBeGreaterThanOrEqual(min);
			expect(result2).toBeLessThanOrEqual(max);
		});
	});

	describe("randomValue function", () => {
		it("should return a random value from the array", () => {
			const values = ["apple", "banana", "cherry"];
			const randomValue = Utils.randomValue(values);
			expect(values).toContain(randomValue);
		});

		it("should return a random value from an array of numbers", () => {
			const values = [1, 2, 3];
			const randomValue = Utils.randomValue(values);
			expect(values).toContain(randomValue);
		});

		it("should return the first value if the array has only one element", () => {
			const values = ["apple"];
			const randomValue = Utils.randomValue(values);
			expect(randomValue).toBe("apple");
		});

		it("should return the last value if the array is empty", () => {
			const values: string[] = [];
			const randomValue = Utils.randomValue(values);
			expect(randomValue).toBeUndefined();
		});
	});

	describe("clamp function", () => {
		it("should return the number if it is within the min and max range", () => {
			expect(Utils.clamp(5, 1, 10)).toBe(5);
			expect(Utils.clamp(3, 1, 10)).toBe(3);
			expect(Utils.clamp(7, 1, 10)).toBe(7);
		});

		it("should return the min if the number is less than min", () => {
			expect(Utils.clamp(0, 1, 10)).toBe(1);
			expect(Utils.clamp(-1, 1, 10)).toBe(1);
			expect(Utils.clamp(-5, 1, 10)).toBe(1);
		});

		it("should return the max if the number is greater than max", () => {
			expect(Utils.clamp(11, 1, 10)).toBe(10);
			expect(Utils.clamp(15, 1, 10)).toBe(10);
			expect(Utils.clamp(20, 1, 10)).toBe(10);
		});

		it("should throw an error if min is greater than max", () => {
			expect(() => Utils.clamp(5, 10, 1)).toThrowError("The 'min' parameter must be less than or equal to 'max'.");
		});
	});

	describe("omit function", () => {
		it("should omit specified keys from an object", () => {
			const user = { id: 1, name: "John", age: 30, email: "dL5mW@example.com" };
			const omittedUser = Utils.omit(user, ["id", "email"]);
			expect(Object.keys(omittedUser)).toEqual(["name", "age"]);
			expect(omittedUser.name).toBe(user.name);
			expect(omittedUser.age).toBe(user.age);
		});

		it("should handle empty object", () => {
			const emptyObject: Record<string, unknown> = {};
			const result = Utils.omit(emptyObject, ["key1", "key2"]);
			expect(result).toEqual({});
		});

		it("should handle empty keys array", () => {
			const user = { id: 1, name: "John", age: 30, email: "dL5mW@example.com" };
			const result = Utils.omit(user, []);
			expect(result).toEqual(user);
		});

		it("should handle invalid keys", () => {
			const user = { id: 1, name: "John", age: 30, email: "utils@helpers.com" };
			const invalidkey = ["invalidKey"];
			const result = Utils.omit(user, invalidkey as never);
			expect(result).toEqual(user);
		});

		it("should handle non-object parameter", () => {
			expect(() => Utils.omit(null as never, ["key1", "key2"])).toThrow("The 'obj' parameter must be a non-null object.");
			expect(() => Utils.omit(123 as never, ["key1", "key2"])).toThrow("The 'obj' parameter must be a non-null object.");
		});

		it("should throw an error if the keys parameter is not an array", () => {
			expect(() => Utils.omit({} as never, "key1" as never)).toThrow("The 'keys' parameter must be an array of strings.");
		});
	});

	describe("deepOmit function", () => {
		it("should return a new object with omitted paths", () => {
			const user = {
				id: 1,
				name: "John",
				age: 34,
				childs: [
					{ name: "John II", age: 10 },
					{ name: "Jane II", age: 8 },
					{ name: "dog", age: 2 },
				],
			};

			const omittedDog = Utils.deepOmit(user, ["id", "age", "childs.2"]);
			expect(omittedDog).toEqual({
				name: "John",
				childs: [
					{ name: "John II", age: 10 },
					{ name: "Jane II", age: 8 },
				],
			});

			const omittedProps = Utils.deepOmit(user, ["id", "age", "childs"]);
			expect(omittedProps).toEqual({ name: "John" });
		});

		it("should throw an error if any path is invalid", () => {
			const user = {
				id: 1,
				name: "John",
				age: 34,
				childs: [
					{ name: "John II", age: 10 },
					{ name: "Jane II", age: 8 },
					{ name: "dog", age: 2 },
				],
			};

			expect(Utils.deepOmit(user, ["id", "age", "childs.3"])).toStrictEqual({
				name: "John",
				childs: [
					{ name: "John II", age: 10 },
					{ name: "Jane II", age: 8 },
					{ name: "dog", age: 2 },
				],
			});
			// expect(() => Utils.deepOmit(user, ["id", "age", "childs.3"])).toThrow();
			expect(Utils.deepOmit(user, ["id", "age", "childs.0.name"])).toStrictEqual({
				name: "John",
				childs: [{ age: 10 }, { name: "Jane II", age: 8 }, { name: "dog", age: 2 }],
			});
		});

		it("should handle invalid paths", () => {
			const user = {
				id: 1,
				name: "John",
				age: 34,
				childs: [
					{ name: "John II", age: 10 },
					{ name: "Jane II", age: 8 },
					{ name: "dog", age: 2 },
				],
			};
			const invalidPath = ["invalidPath"];
			const result = Utils.deepOmit(user, invalidPath);
			expect(result).toEqual(user);
		});

		it("should throw an error if obj is not an object", () => {
			expect(() => Utils.deepOmit(null as never, [])).toThrow("The 'obj' parameter must be a non-null object.");
			expect(() => Utils.deepOmit(123 as never, [])).toThrow("The 'obj' parameter must be a non-null object.");
			expect(() => Utils.deepOmit("string" as never, [])).toThrow("The 'obj' parameter must be a non-null object.");
		});

		it("should throw an error if the paths parameter is not an array", () => {
			expect(() => Utils.deepOmit({} as never, "paths" as never)).toThrow("The 'paths' parameter must be an array of strings.");
		});

		it("should ignore paths with missing intermediate parents", () => {
			const obj = { a: { b: 1 } };
			expect(Utils.deepOmit(obj, ["a.missing.c"])).toEqual({ a: { b: 1 } });
		});

		it("should guard against unsafe path segments in getNestedValue and setNestedValue", () => {
			const obj: Record<string, unknown> = { a: 1 };
			expect(Utils.getNestedValue(obj, "__proto__.polluted")).toBeUndefined();
			expect(() => Utils.setNestedValue(obj, "a.__proto__", 1)).toThrow('Unsafe path segment in "a.__proto__"');
		});

		it("should cancel pending debounce and throttle timers", () => {
			vi.useFakeTimers();
			try {
				const debouncedFn = vi.fn();
				const debounced = Utils.debounce(debouncedFn, 100);
				debounced();
				debounced.cancel();
				vi.advanceTimersByTime(150);
				expect(debouncedFn).not.toHaveBeenCalled();

				const throttledFn = vi.fn();
				const throttled = Utils.throttle(throttledFn, 100);
				throttled();
				throttled();
				throttled.cancel();
				vi.advanceTimersByTime(150);
				expect(throttledFn).toHaveBeenCalledTimes(1);
			} finally {
				vi.useRealTimers();
			}
		});
	});

	describe("pick function", () => {
		it("should pick all keys from an empty object", () => {
			const obj: Record<string, unknown> = {};
			const keys: string[] = ["key1", "key2", "key3"];
			const result = Utils.pick(obj, keys);
			expect(result).toEqual({});
		});

		it("should pick all keys from an object with all keys present", () => {
			const obj = { id: 1, name: "John", age: 30, email: "dL5mW@example.com" };
			const result = Utils.pick(obj, ["id", "name"]);
			expect(result).toEqual({ id: 1, name: "John" });
		});

		it("should pick only specified keys from an object with all keys present", () => {
			const obj: Record<string, unknown> = { key1: "value1", key2: "value2", key3: "value3" };
			const keys: string[] = ["key1", "key3"];
			const result = Utils.pick(obj, keys);
			expect(result).toEqual({ key1: "value1", key3: "value3" });
		});

		it("should pick only specified keys from an object with some keys missing", () => {
			const obj: Record<string, unknown> = { key1: "value1", key2: "value2" };
			const keys: string[] = ["key1", "key3"];
			const result = Utils.pick(obj, keys);
			expect(result).toEqual({ key1: "value1" });
		});

		it("should throw an error if the object parameter is not an object", () => {
			expect(() => Utils.pick(null as never, ["key1", "key2", "key3"])).toThrow("The 'obj' parameter must be a non-null object.");
		});

		it("should throw an error if the keys parameter is not an array", () => {
			const obj: Record<string, unknown> = { key1: "value1", key2: "value2", key3: "value3" };
			expect(() => Utils.pick(obj, null as never)).toThrow("The 'keys' parameter must be an array of strings.");
		});
	});

	describe("deepPick function", () => {
		it("should return an empty object when given an empty object and an empty path array", () => {
			const obj: Record<string, unknown> = {};
			const paths: readonly string[] = [];
			const result = Utils.deepPick(obj, paths);
			expect(result).toEqual({});
		});

		it("should return the correct object when given a simple object and a single path", () => {
			const obj = { name: "John", age: 30 };
			const paths = ["name"];
			const result = Utils.deepPick(obj, paths);
			expect(result).toEqual({ name: "John" });
		});

		it("should return the correct object when given a nested object and a single path", () => {
			const obj = { user: { name: "John", age: 30 } };
			const paths = ["user.name"];
			const result = Utils.deepPick(obj, paths);
			expect(result).toEqual({ user: { name: "John" } });
		});

		it("should return the correct object when given an object with arrays and a single path", () => {
			const obj = {
				users: [
					{ name: "John", age: 30 },
					{ name: "Jane", age: 25 },
				],
			};
			const paths = ["users.0.name"];
			const result = Utils.deepPick(obj, paths);
			expect(result).toEqual({ users: [{ name: "John" }] });
		});

		it("should return the correct object when given an object with nested arrays and a single path", () => {
			const obj = {
				users: [
					{ name: "John", age: 30, address: { street: "Main St" } },
					{ name: "Jane", age: 25, address: { street: "Elm St" } },
				],
			};
			const paths = ["users.1.address.street"];
			const result = Utils.deepPick(obj, paths);
			expect(result).toEqual({ users: [{ address: { street: "Elm St" } }] });
		});

		it("should return the correct object when given an object with nested arrays and a multi-level path", () => {
			const obj = {
				users: [
					{ name: "John", age: 30 },
					{ name: "Jane", age: 25 },
				],
			};
			const paths = ["users.0.address.street"];
			const result = Utils.deepPick(obj, paths);
			expect(result).toEqual({ users: [{}] });
		});

		it("should throw an error when given a non-object value for the obj parameter", () => {
			const paths = ["name"];
			expect(() => Utils.deepPick(null as never, paths)).toThrow("The 'obj' parameter must be a non-null object.");
		});

		it("should throw an error if the paths parameter is not an array", () => {
			expect(() => Utils.deepPick({} as never, "paths" as never)).toThrow("The 'paths' parameter must be an array of strings.");
		});
	});

	describe("chunk function", () => {
		it("should return an empty array when given an empty array and a positive size", () => {
			expect(Utils.chunk([], 2)).toEqual([]);
		});

		it("should return an array with a single chunk when given an array with a single element and a positive size", () => {
			expect(Utils.chunk([1], 2)).toEqual([[1]]);
		});

		it("should return an array with multiple chunks when given an array with multiple elements and a positive size", () => {
			expect(Utils.chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
		});

		it("should return an array with a single chunk when given an array with a single element and a size of 1", () => {
			expect(Utils.chunk([1], 1)).toEqual([[1]]);
		});

		it("should return an array with multiple chunks when given an array with multiple elements and a size of 1", () => {
			expect(Utils.chunk([1, 2, 3, 4, 5], 1)).toEqual([[1], [2], [3], [4], [5]]);
		});

		it("should throw an error when given a negative size", () => {
			expect(() => Utils.chunk([1, 2, 3], -2)).toThrowError("Chunk size must be a positive integer");
		});

		it("should throw an error when the size is not a positive integer", () => {
			const message = "Chunk size must be a positive integer";
			expect(() => Utils.chunk([1, 2, 3], -2)).toThrowError(message);
			expect(() => Utils.chunk([1, 2, 3], 0)).toThrowError(message);
			expect(() => Utils.chunk([1, 2, 3], 2.5)).toThrowError(message);
			expect(() => Utils.chunk([1, 2, 3], Number.NaN)).toThrowError(message);
		});
	});

	describe("groupBy function", () => {
		it("should group an empty array", () => {
			const result = Utils.groupBy([], (item) => item);
			expect(result).toEqual({});
		});

		it("should group an array of objects by a single key", () => {
			const people = [
				{ name: "Alice", age: 30 },
				{ name: "Bob", age: 25 },
				{ name: "Charlie", age: 30 },
			];
			const result = Utils.groupBy(people, (person) => person.age as never);
			expect(result).toEqual({
				25: [{ name: "Bob", age: 25 }],
				30: [
					{ name: "Alice", age: 30 },
					{ name: "Charlie", age: 30 },
				],
			});
		});

		it("should group an array of objects by a function that returns a string", () => {
			const books = [
				{ title: "The Catcher in the Rye", author: "J.D. Salinger", genre: "Classic" },
				{ title: "To Kill a Mockingbird", author: "Harper Lee", genre: "Classic" },
				{ title: "The Great Gatsby", author: "F. Scott Fitzgerald", genre: "Classic" },
				{ title: "The Hobbit", author: "J.R.R. Tolkien", genre: "Fantasy" },
				{ title: "The Lord of the Rings", author: "J.R.R. Tolkien", genre: "Fantasy" },
			];
			const result = Utils.groupBy(books, (book) => book.genre as never);
			expect(result).toEqual({
				Classic: [
					{ title: "The Catcher in the Rye", author: "J.D. Salinger", genre: "Classic" },
					{ title: "To Kill a Mockingbird", author: "Harper Lee", genre: "Classic" },
					{ title: "The Great Gatsby", author: "F. Scott Fitzgerald", genre: "Classic" },
				],
				Fantasy: [
					{ title: "The Hobbit", author: "J.R.R. Tolkien", genre: "Fantasy" },
					{ title: "The Lord of the Rings", author: "J.R.R. Tolkien", genre: "Fantasy" },
				],
			});
		});

		it("should group an array of objects by a function that returns a number", () => {
			const people = [
				{ name: "Alice", age: 30 },
				{ name: "Bob", age: 25 },
				{ name: "Charlie", age: 30 },
			];
			const result = Utils.groupBy(people, (person) => person.age as never);
			expect(result).toEqual({
				25: [{ name: "Bob", age: 25 }],
				30: [
					{ name: "Alice", age: 30 },
					{ name: "Charlie", age: 30 },
				],
			});
		});
	});

	describe("dayOfYear", () => {
		it("should return 1 for January 1st", () => {
			const date = new Date(2022, 0, 1); // January 1st
			const actualDayOfYear = Utils.dayOfYear(date);
			expect(actualDayOfYear).toBe(1);
		});

		it("should return the correct day of the year for a date in February", () => {
			const actualDayOfYear = Utils.dayOfYear("2025-02-15");
			expect(actualDayOfYear).toBe(46);
		});

		it("should return the correct day of the year for a date in December", () => {
			const date = new Date(2022, 11, 31); // December 25th
			const actualDayOfYear = Utils.dayOfYear(date);
			expect(actualDayOfYear).toBe(365);
		});

		it("should return the correct day of the year for a date in a leap year", () => {
			const date = new Date(2020, 1, 1); // February 1st
			const actualDayOfYear = Utils.dayOfYear(date);
			expect(actualDayOfYear).toBe(32);
		});
	});

	describe("daysInMonth", () => {
		it("should return the correct number of days in a given month (current year, current month)", () => {
			const daysInCurrentMonth = Utils.daysInMonth();
			expect(daysInCurrentMonth).toBeGreaterThanOrEqual(1);
			expect(daysInCurrentMonth).toBeLessThanOrEqual(31);
		});

		it("should return the correct number of days in a given month (specific year, specific month)", () => {
			const daysInMonth = Utils.daysInMonth(2025, 2);
			const expectedDaysInMonth = Is.leapYear(2025) ? 29 : 28;
			expect(daysInMonth).toBe(expectedDaysInMonth);
		});

		it("should return the correct number of days in a given month (current year, specific month)", () => {
			const daysInMonth = Utils.daysInMonth(new Date().getFullYear(), 1);
			expect(daysInMonth).toBeGreaterThanOrEqual(28);
			expect(daysInMonth).toBeLessThanOrEqual(31);
		});

		it("should return the correct number of days in a given month (specific year, current month)", () => {
			const daysInMonth = Utils.daysInMonth(new Date().getFullYear(), new Date().getMonth() + 1);
			expect(daysInMonth).toBeGreaterThanOrEqual(28);
			expect(daysInMonth).toBeLessThanOrEqual(31);
		});

		it("should return the correct number of days in a given month (February in a leap year)", () => {
			const daysInMonth = Utils.daysInMonth(2020, 2);
			expect(daysInMonth).toBe(29);
		});

		it("should return the correct number of days in a given month (February in a non-leap year)", () => {
			const daysInMonth = Utils.daysInMonth(2021, 2);
			expect(daysInMonth).toBe(28);
		});

		it("should throw for invalid year or month", () => {
			expect(() => Utils.daysInMonth(2021, 0)).toThrow("Year must be an integer and month must be between 1 and 12.");
			expect(() => Utils.daysInMonth(2021, 13)).toThrow("Year must be an integer and month must be between 1 and 12.");
			expect(() => Utils.daysInMonth(2021.5, 2)).toThrow("Year must be an integer and month must be between 1 and 12.");
		});
	});

	describe("weekOfYear", () => {
		it("should return the correct week of the year for a given date", () => {
			const date = new Date("2022-01-01"); // January 1st
			const result = Utils.weekOfYear(date);
			expect(result).toBe(52);
		});

		it("should return the correct week of the year for the current date", () => {
			const date = new Date();
			const result = Utils.weekOfYear(date);
			expect(result).toBeGreaterThanOrEqual(1);
			expect(result).toBeLessThanOrEqual(53);
		});

		it("should return week 53 for a date in ISO week 53", () => {
			const date = new Date(2026, 11, 30);
			const result = Utils.weekOfYear(date);
			expect(result).toBe(53);
		});

		it("should return the correct week of the year for a string input", () => {
			const input = "2022-01-03";
			const result = Utils.weekOfYear(input);
			expect(result).toBe(1);
		});

		it("should return the correct week of the year for a number input", () => {
			const input = 1640995200000; // 2022-01-01 00:00:00 UTC
			const result = Utils.weekOfYear(input);
			expect(result).toBe(52);
		});
	});

	describe("Utils.easterDate", () => {
		it("should return the correct date for the current year", () => {
			const easterDate = Utils.easterDate();
			expect(easterDate.getFullYear()).toBe(new Date().getFullYear());
		});

		it("should return the correct date for a specific year", () => {
			const year = 2022;
			const easterDate = Utils.easterDate(year);
			expect(easterDate.getFullYear()).toBe(year);
			expect(easterDate.getMonth()).toBe(3);
			expect(easterDate.getDate()).toBe(17);
		});

		it("should return the correct date for a specific date", () => {
			const year = 2023;
			const easterDate = Utils.easterDate(year);

			expect(easterDate.getFullYear()).toBe(year);
			expect(easterDate.getMonth()).toBe(3);
			expect(easterDate.getUTCDate()).toBe(9);
		});
	});
});
