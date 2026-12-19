<div id="top" align="center">
<h1>
  <img src="./logo.png" alt="Helpers Library" width="128" />  
  <br>Helpers Library <a href="https://navto.me/heliomarpm" target="_blank"><img src="https://navto.me/assets/navigatetome-brand.png" width="32"/></a>

[![Test][url-test-badge]][url-test]
[![Coverage][url-coverage-badge]][url-coverage-report]
[![DeepScan grade][url-deepscan-badge]][url-deepscan]
[![CodeFactor][url-codefactor-badge]][url-codefactor]

[![NPM version][url-npm-badge]][url-npm]
[![Downloads][url-downloads-badge]][url-downloads]

  <!-- ![lodash](https://img.shields.io/github/package-json/dependency-version/heliomarpm/helpers/lodash)   -->
</h1>

<div class="badges">

[![PayPal][url-paypal-badge]][url-paypal]
[![Ko-fi][url-kofi-badge]][url-kofi]
[![Liberapay][url-liberapay-badge]][url-liberapay]
[![GitHub Sponsors][url-github-sponsors-badge]][url-github-sponsors]

</div>
</div>

## 📚 About

`Helpers` is a collection of TypeScript utility functions for formatting, type checking, conversion and everyday tasks, with first-class support for Brazilian documents and formats: CPF, CNPJ (including the new **alphanumeric CNPJ**), CEP, phone numbers and amounts written out in words.

> [!NOTE]
> The Cryptor utility lives in its own package: [@heliomarpm/cryptoh](https://www.npmjs.com/package/@heliomarpm/cryptoh). `Utils.crypto` has been removed; use `cryptoh` instead.

### Requirements

- Node.js v24+ (or a modern browser; `Is.platform` returns `false` outside Node)

## 🚀 Features

- Type checking utilities (`Is`)
- String, number and date formatting helpers (`Format`)
- Type conversion functions (`To`)
- General utility functions (`Utils`)
- Brazilian helpers: CPF, CNPJ (numeric and alphanumeric), CEP, phone, amount in words
- Fully typed with TypeScript
- Zero dependencies
- CommonJS, ES Module, and Browser / CDN support

## 📦 Installation

You can install the library using `npm` or `yarn`:

```bash
npm i @heliomarpm/helpers
# or
yarn add @heliomarpm/helpers
```

### CDN (Browser / Vanilla JS)

**ES Module (`<script type="module">`):**

```html
<script type="module">
  import { Format, Is, To, Utils } from 'https://cdn.jsdelivr.net/npm/@heliomarpm/helpers/+esm';

  console.log(Format.ptBr.cpf('12345678901'));
</script>
```

**Classic `<script>` tag (exposes global `helpers`):**

```html
<script src="https://cdn.jsdelivr.net/npm/@heliomarpm/helpers"></script>
<script>
  console.log(helpers.Format.ptBr.cpf('12345678901'));
  console.log(helpers.Is.cpf('111.222.333-00'));
</script>
```

## 🔧 Basic Usage

To use the library in a TypeScript or modern JavaScript project, you can import it directly:

```typescript
import { Is, To, Format, Utils } from '@heliomarpm/helpers';
 
// Type checking
Is.cpf('111.222.333-00'); // false
Is.cnpj('11.222.333/0001-00'); // false
Is.cnpj('12.ABC.345/01DE-35'); // true (alphanumeric CNPJ)
 
// Conversion
To.boolean('1'); // true
To.boolean('false'); // false
To.boolean('invalid'); // false
To.number('123.45'); // 123.45
 
// Formatting
Format.date('2025-03-02', 'dddd, dd MMMM yyyy', { locale: 'en-US' }); // "Sunday, 02 March 2025"
Format.ptBr.valorPorExtenso(100_000); // "cem mil"
 
// General utilities
Utils.getNestedValue({ user: { name: { first: 'John' } } }, 'user.name.first'); // "John"
 
const target = { user: { name: { first: 'John', last: 'Doe' } } };
 
Utils.setNestedValue(target, 'user.name.first', 'Jane');
Utils.setNestedValue(target, 'children[0].name', 'John');
Utils.setNestedValue(target, 'animals[0]', 'dog');
Utils.setNestedValue(target, 'animals[1]', 'cat');
 
// target is now:
// {
//   user: { name: { first: 'Jane', last: 'Doe' } },
//   children: [{ name: 'John' }],
//   animals: ['dog', 'cat']
// }
```

## 🚀 Main functionalities

Import utilities directly:

```typescript
import { Format, Is, To, Utils } from "@heliomarpm/helpers";
```

## 📅 Date handling

Every function that receives a date (`To.date`, `To.dateParts`, `Is.date`, `Format.date`, `Utils.dayOfYear`, ...) follows the same rules:

| Input | Interpreted as |
| --- | --- |
| `Date` | the same instant |
| `number` | timestamp in milliseconds |
| `'2025-03-02'` | midnight in the **local** time zone (not UTC) |
| `'2025-03-02T10:30'`, `'2025-03-02 10:30:15'` | local time |
| `'2025-03-02T10:30:00Z'`, `'2025-03-02T10:30:00-03:00'` | absolute instant (UTC / offset) |
| `'02/03/2025'`, `'02/03/2025 10:30'` | `dd/MM/yyyy`, local time |
| textual formats (e.g. `Date#toString()` output) | delegated to the JavaScript engine |

Impossible dates such as `'2025-02-30'` are invalid. `Format.date` displays dates in the local time zone unless you pass `timeZoneUTC: true`.

## 📚 API Reference

See the [API documentation](https://heliomarpm.github.io/helpers) for a complete list of available functions and their signatures.

<details>
  <summary>Format Helpers</summary>

### Brazilian Formats (ptBr)

```typescript
Format.ptBr.cnpj("12345678000195"); // '12.345.678/0001-95'
Format.ptBr.cnpj("12ABC34501DE35"); // '12.ABC.345/01DE-35' (alphanumeric CNPJ)
Format.ptBr.cnpj("1234567890123400", "Invalid CNPJ"); // 'Invalid CNPJ'
 
Format.ptBr.cpf("12345678909"); // '123.456.789-09'
Format.ptBr.cpf("1234567890100", "Invalid CPF"); // 'Invalid CPF'
 
Format.ptBr.cep("12345678"); // '12345-678'
Format.ptBr.cep("1234567800", "Invalid CEP"); // 'Invalid CEP'
 
Format.ptBr.telefone("11999999999"); // '11 99999-9999'
Format.ptBr.telefone("999999999", "11"); // '11 99999-9999' (default area code)
Format.ptBr.telefone("1199999999900", "Invalid phone"); // 'Invalid phone'
 
Format.ptBr.valorPorExtenso(1234); // 'mil duzentos e trinta e quatro'
Format.ptBr.valorPorExtenso(1200); // 'mil e duzentos'
```

These functions only format; use `Is.cpf` / `Is.cnpj` to validate the check digits.

### Date Formatting

```typescript
Format.date(new Date(), "dd/MM/yyyy HH:mm:ss"); // '31/12/2023 23:59:59'
Format.date("2025-03-02", "dddd, dd MMMM yyyy", { locale: "en-US" }); // 'Sunday, 02 March 2025'
Format.date("2025-03-02", "dd [de] MMMM [de] yyyy", { locale: "pt-BR" }); // '02 de março de 2025'
Format.date("2025-03-02T13:00:00Z", "HH:mm", { timeZoneUTC: true }); // '13:00'
```

Options: `locale` (defaults to the environment locale) and `timeZoneUTC` (defaults to `false`, i.e. local time).

#### Supported tokens

| Token | Output |
| --- | --- |
| `a` / `A` | `am`/`pm` in lowercase / `AM`/`PM` in uppercase |
| `hh` / `h` | hours in 12h format (`01-12` / `1-12`) |
| `HH` / `H` | hours in 24h format (`00-23` / `0-23`) |
| `mm` | minutes (`00-59`) |
| `ss` | seconds (`00-59`) |
| `SSS` | milliseconds (`000-999`) |
| `yyyy` / `yy` | year (`2024` / `24`) |
| `MMMM` / `MMM` | month name (`January` / `Jan`) |
| `MM` / `M` | month number (`01-12` / `1-12`) |
| `dddd` / `ddd` | weekday name (`Sunday` / `Sun`) |
| `dd` / `d` | day of the month (`01-31` / `1-31`) |
| `[text]` | literal text, not interpreted (e.g. `dd [de] MMMM`) |

Letters that are also tokens (`a`, `d`, `h`, `m`, `s`...) must be wrapped in `[ ]` when you want them as literal text.

### Number Formatting

```typescript
// Format currency (defaults to BRL / pt-BR)
Format.currency(1234.56); // 'R$ 1.234,56'
Format.currency(1234.56, { locale: "en-US", currency: "USD" }); // '$1,234.56'
 
// Format a number with two decimal places
Format.number(1234.56, "pt-BR"); // '1.234,56'
Format.number(1234.56, "en-US"); // '1,234.56'
 
// Abbreviate a number (1.23K, 1.23M, etc.)
Format.abbreviateNumber(1234567); // '1.23M'
Format.abbreviateNumber(999_999); // '1M'
 
// Remove non-numeric characters from a string
Format.onlyNumbers("abc123"); // '123'
 
// Pad a number with leading zeros to match the number of digits of a reference value
Format.padZerosByRef(5, 100); // '005'
```

### String Formatting

```typescript
// Capitalize a name, keeping conjunctions in lowercase
Format.titleCase("john doe"); // 'John Doe'
Format.titleCase("MARIA DA SILVA"); // 'Maria da Silva'
 
// Slugify a string (accents are removed)
Format.slugify("Ação de Inverno!"); // 'acao-de-inverno'
 
// Mask a part of a string with a single character: (value, maskChar, startIndex, finalIndex)
Format.maskIt("1234567890", "*", 3, 6); // '123***7890'
Format.maskItParts("Heliomar P. Marques", "*", 1); // 'H******* P. M******'
 
// Truncate a text to a maximum length and append an ellipsis
Format.truncate("Hello, world!", 9); // 'Hello,...'
Format.truncate("Short text", 10); // 'Short text'
 
// Interpolate a template with named placeholders...
Format.interpolate("Hello, {name}!", { name: "John" }); // 'Hello, John!'
Format.interpolate("{user.name} is {user.age} years old", { user: { name: "Ana", age: 30 } }); // 'Ana is 30 years old'

// ...or with positional placeholders
Format.interpolate("The sum of {0} and {1} is {2}.", 1, 2, 3); // 'The sum of 1 and 2 is 3.'
```

</details>

<details>
  <summary>Is Helpers (Type Checking)</summary>

```typescript
Is.cpf("123.456.789-09"); // true. Accepts '12345678909' too
Is.cnpj("12.345.678/0001-95"); // true. Accepts '12345678000195' too
Is.cnpj("12.ABC.345/01DE-35"); // true. Alphanumeric format, in effect since 2026-07-01
Is.numeric("123"); // true
Is.equals({ a: 1, b: [1, 2] }, { b: [1, 2], a: 1 }); // true (deep comparison)
Is.equals([1, 2, 3], [3, 2, 1], true); // true (ignoring array order)
Is.date("2023-12-31"); // true
Is.date("2025-02-30"); // false
Is.dateBetween(new Date("2022-01-15"), new Date("2022-01-01"), new Date("2022-01-31")); // true (inclusive)
Is.nullOrEmpty(""); // true. null, undefined, [], {}, empty Set/Map, blank strings
Is.nullOrEmpty(0); // false
Is.object({}); // true
Is.email("user@example.com"); // true
Is.odd(123); // true
Is.even(123); // false
Is.uuid("12345678-1234-1234-1234-123456789012"); // true (format only)
Is.uuid("12345678-1234-4234-a234-123456789012", 4); // true (also checks version and variant)
Is.promise(new Promise(() => {})); // true (any thenable)
Is.function(() => {}); // true
Is.url("https://example.com"); // true (http and https only)
Is.json('{"name": "John", "age": 30}'); // true
Is.leapYear(2024); // true
 
// OS and Architecture checks (all `false` outside Node)
Is.platform.windowsOS;
Is.platform.linuxOS;
Is.platform.macOS;
Is.platform.arch_x86;
Is.platform.arch_x64;
Is.platform.arch_Arm;
Is.platform.arch_Arm64;
```

</details>

<details>
  <summary>To Helpers (Conversion)</summary>

```typescript
To.boolean("true"); // true
To.boolean("0.0"); // false
To.number("123.45"); // 123.45
To.number("abc"); // NaN
To.date("2025-03-02"); // Date at 2025-03-02 00:00 (local time)
To.date("02/03/2025"); // Date at 2025-03-02 00:00 (dd/MM/yyyy)
To.date(1793456000000); // Date from a timestamp
To.dateParts("2025-03-02 10:30:15"); // { year: 2025, month: 3, day: 2, hour: 10, minute: 30, second: 15, timestamp: ... }
To.dictionary(jsonObject); // Converts to Record<string, T>
```

</details>

<details>
  <summary>Utils Helpers</summary>

```typescript
// Brazilian documents (handy for test data)
Utils.gerarCPF(); // '12345678909'
Utils.gerarCPF({ formatted: true }); // '123.456.789-09'
Utils.gerarCNPJ(); // '12345678000195'
Utils.gerarCNPJ({ alfanumerico: true, formatted: true }); // '12.ABC.345/01DE-35'
 
// Arrays
Utils.sortBy(["name", "-age"]); // Compare function for Array#sort ('-' = descending)
Utils.orderBy(array, "key", "asc"); // Returns a new sorted array (does not mutate)
Utils.groupBy(
  [
    { name: "Alice", age: 30 },
    { name: "Bob", age: 25 },
  ],
  (person) => person.age,
); // { 25: [{ name: 'Bob', age: 25 }], 30: [{ name: 'Alice', age: 30 }] }
Utils.chunk([1, 2, 3, 4, 5], 2); // [[1, 2], [3, 4], [5]]
 
// Objects
Utils.getNestedValue(obj, "user.name"); // Get nested value ('a.b' or 'a.b[0].c')
Utils.setNestedValue(obj, "user.name", value); // Set nested value, creating missing nodes
Utils.omit({ id: 1, name: "John", age: 30 }, ["name", "age"]); // { id: 1 }
Utils.pick({ id: 1, name: "John", age: 30 }, ["name", "age"]); // { name: 'John', age: 30 }
Utils.deepOmit({ id: 1, items: [{ name: "item 1" }, { name: "item 2" }] }, ["items.0"]); // { id: 1, items: [{ name: 'item 2' }] }
Utils.deepPick({ id: 1, items: [{ name: "item 1" }, { name: "item 2" }] }, ["id", "items.0"]); // { id: 1, items: [{ name: 'item 1' }] }
 
// Values
Utils.ifNull(value, defaultValue); // Null coalescing
Utils.ifNullOrEmpty(value, value2, defaultValue); // First value that is not null, undefined or empty
Utils.randomNum(1, 10); // Random integer between 1 and 10
Utils.randomValue(["a", "b", "c"]); // Random item of an array
Utils.clamp(5, 1, 10); // 5
 
// Identifiers
Utils.UUIDv4(); // '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d'
Utils.UUIDv7(); // Time-ordered UUID, strictly increasing within a process
 
// Dates
Utils.months({ locale: "pt-BR", month: "long" }); // ['Janeiro', 'Fevereiro', ...]
Utils.weekdays({ locale: "pt-BR", weekday: "long" }); // ['Domingo', 'Segunda-feira', ...]
Utils.dayOfYear("2025-02-15"); // 46
Utils.weekOfYear("2022-01-01"); // 52 (ISO 8601 week)
Utils.daysInMonth(2024, 2); // 29
Utils.easterDate(2025); // Date for 2025-04-20
 
// Async and functions
Utils.sleep(1000); // Sleep for 1 second
Utils.retry(fn, { retries: 5, delay: 500, onRetry: (error, attempt) => console.log(`Attempt ${attempt} failed: ${error.message}`) }); // 'retries' = maximum number of attempts
Utils.memoize(fn, { maxSize: 100 }); // Memoize function (custom cache key via `key`)
Utils.debounce(fn, 100); // Debounced function, with .cancel()
Utils.throttle(fn, 100); // Throttled function, with .cancel()
Utils.once(fn); // Function that runs only once
Utils.pipe(fn1, fn2, fn3); // Left-to-right composition
Utils.compose(fn1, fn2, fn3); // Right-to-left composition
```

</details>

## 📦 Project Scripts

- `npm run check` — runs formatter, linter and import sorting to the requested files
- `npm run format` — run the formatter on a set of files
- `npm run lint` — run various checks on a set of files
- `npm run test` — run unit tests
- `npm run test:c` — run unit tests with coverage
- `npm run docs:dev` — run documentation locally
- `npm run commit` — run conventional commits check
- `npm run release:test` — dry run semantic release
- `npm run build` — build library

## 📦 Dependencies

✅ Zero runtime dependencies | Lightweight & secure  
🔄 All devDependencies are pinned to exact versions

## 🤝 Contributions and Support

There are several ways to contribute:

- ⭐ Star the repository
- 🐞 Report bugs
- 💡 Suggest features or new stacks
- 🧾 Improve the documentation
- 📢 Share the project

To propose an improvement or contribution, please check the [Contribution Guide](https://github.com/heliomarpm/helpers/blob/main/docs/CONTRIBUTING.md).\
If you need help or have encountered an issue, please refer to the [Support](https://github.com/heliomarpm/helpers/blob/main/docs/SUPPORT.md) page or open an [Issue](https://github.com/heliomarpm/helpers/issues). Please also read the [Code of Conduct](https://github.com/heliomarpm/helpers/blob/main/docs/CODE_OF_CONDUCT.md).

Thanks to everyone who has already contributed:

[![Contributors](https://contrib.rocks/image?repo=heliomarpm/helpers)](https://github.com/heliomarpm/helpers/graphs/contributors)

###### Created with [contrib.rocks](https://contrib.rocks/image?repo=heliomarpm/helpers)

## 💵 Support the Project

If you like the project, please consider making a donation to the developer via `GitHub Sponsors`, `Ko-fi`, `PayPal`, or `Liberapay` — the choice is yours. 😉

<div class="badges">

[![PayPal][url-paypal-badge]][url-paypal]
[![Ko-fi][url-kofi-badge]][url-kofi]
[![Liberapay][url-liberapay-badge]][url-liberapay]
[![GitHub Sponsors][url-github-sponsors-badge]][url-github-sponsors]

</div>

## 📝 License

Distributed under the [MIT](https://github.com/heliomarpm/helpers/blob/main/LICENSE) license © [Heliomar P. Marques](https://github.com/heliomarpm). [🔝](#top)

Feel free to use, customize, and extend these capabilities within your own development environments.

---

<!-- Sponsor badges -->
[url-github-sponsors]: https://github.com/sponsors/heliomarpm
[url-github-sponsors-badge]: https://img.shields.io/badge/GitHub%20-Sponsor-1C1E26?style=for-the-badge&labelColor=1C1E26&color=db61a2
[url-kofi]: https://ko-fi.com/heliomarpm
[url-kofi-badge]: https://img.shields.io/badge/kofi-1C1E26?style=for-the-badge&labelColor=1C1E26&color=ff5f5f
[url-liberapay]: https://liberapay.com/heliomarpm
[url-liberapay-badge]: https://img.shields.io/badge/liberapay-1C1E26?style=for-the-badge&labelColor=1C1E26&color=f6c915
[url-paypal]: https://bit.ly/paypal-sponsor-heliomarpm
[url-paypal-badge]: https://img.shields.io/badge/donate%20on-paypal-1C1E26?style=for-the-badge&labelColor=1C1E26&color=0475fe

<!-- GitHub Actions badges -->
[url-test]: https://github.com/heliomarpm/helpers/actions/workflows/0.test.yml
[url-test-badge]: https://github.com/heliomarpm/helpers/actions/workflows/0.test.yml/badge.svg
[url-coverage-badge]: https://img.shields.io/endpoint?url=https://heliomarpm.github.io/helpers/coverage/coverage-badge.json
[url-coverage-report]: https://heliomarpm.github.io/helpers/coverage
[url-codeql]: https://github.com/heliomarpm/helpers/actions/workflows/codeql.yml/badge.svg 

<!-- https://img.shields.io/endpoint?url=https://heliomarpm.github.io/helpers/coverage-badge.json&label=coverage&suffix=%25 -->

<!-- other badges -->
[url-codefactor]: https://www.codefactor.io/repository/github/heliomarpm/helpers
[url-codefactor-badge]: https://www.codefactor.io/repository/github/heliomarpm/helpers/badge
[url-deepscan]: https://deepscan.io/dashboard#view=project&tid=19612&pid=28935&bid=933374
[url-deepscan-badge]: https://deepscan.io/api/teams/19612/projects/28935/branches/933374/badge/grade.svg
[url-downloads]: http://badge.fury.io/js/@heliomarpm/helpers.svg
[url-downloads-badge]: https://img.shields.io/npm/d18m/@heliomarpm/helpers.svg
[url-npm]: https://www.npmjs.com/package/@heliomarpm/helpers
[url-npm-badge]: https://img.shields.io/npm/v/@heliomarpm/helpers.svg
