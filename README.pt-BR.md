<div id="top" align="center">
  <p>🇺🇸 <a href="README.md">English</a> | 🇧🇷 Português</p>
  <h1>
    <img src="./logo.png" alt="Biblioteca Helpers" width="128" />  
    <br>Biblioteca Helpers <a href="https://navto.me/heliomarpm" target="_blank"><img src="https://navto.me/assets/navigatetome-brand.png" width="32"/></a>
  </h1>

  <p>
    <strong>`Helpers`</strong> é uma coleção de funções utilitárias em TypeScript para formatação, verificação de tipos, conversão e tarefas do dia a dia, com suporte nativo a documentos e formatos brasileiros: CPF, CNPJ (incluindo o novo **CNPJ alfanumérico**), CEP, números de telefone e valores por extenso.
  </p>
 
  [![CodeFactor][url-codefactor-badge]][url-codefactor]
  [![Test][url-test-badge]][url-test]
  [![Coverage][url-coverage-badge]][url-coverage-report]
  ![Stack][stack-badge]
  [![License][url-license-badge]][url-license]

  [![NPM Version][url-npm-badge]][url-npm]
  [![Downloads][url-downloads-badge]][url-downloads]
  [![Downloads][url-downloads-badge-m]][url-downloads]

  <!-- <p>
    <a href="https://error-tracker-php.vercel.app"><img src="https://img.shields.io/badge/Demo-Testar%20no%20Navegador-00c2ca?style=for-the-badge&logo=vercel&labelColor=1C1E26" alt="Live Demo" /></a>
  </p> -->
</div>

> [!NOTE]
> O utilitário Cryptor vive em seu próprio pacote: [@heliomarpm/cryptoh](https://www.npmjs.com/package/@heliomarpm/cryptoh). `Utils.crypto` foi removido; utilize `cryptoh` em seu lugar.

### Requisitos

- Node.js v24+ (ou um navegador moderno; `Is.platform` retorna `false` fora do Node)

## 🚀 Recursos

- Utilitários de verificação de tipos (`Is`)
- Auxiliares de formatação de strings, números e datas (`Format`)
- Funções de conversão de tipos (`To`)
- Funções utilitárias gerais (`Utils`)
- Auxiliares brasileiros: CPF, CNPJ (numérico e alfanumérico), CEP, telefone, valor por extenso
- Totalmente tipado com TypeScript
- Zero dependências
- Suporte a CommonJS, ES Module e Navegador / CDN

## 📦 Instalação

Você pode instalar a biblioteca usando `npm` ou `yarn`:

```bash
npm i @heliomarpm/helpers
# ou
yarn add @heliomarpm/helpers
```

### CDN (Navegador / Vanilla JS)

**ES Module (`<script type="module">`):**

```html
<script type="module">
  import { Format, Is, To, Utils } from 'https://cdn.jsdelivr.net/npm/@heliomarpm/helpers/+esm';

  console.log(Format.ptBr.cpf('12345678901'));
</script>
```

**Tag `<script>` clássica (expõe o global `helpers`):**

```html
<script src="https://cdn.jsdelivr.net/npm/@heliomarpm/helpers"></script>
<script>
  console.log(helpers.Format.ptBr.cpf('12345678901'));
  console.log(helpers.Is.cpf('111.222.333-00'));
</script>
```

## 🔧 Uso Básico

Para usar a biblioteca em um projeto TypeScript ou JavaScript moderno, você pode importá-la diretamente:

```typescript
import { Is, To, Format, Utils } from '@heliomarpm/helpers';
 
// Verificação de tipos
Is.cpf('111.222.333-00'); // false
Is.cnpj('11.222.333/0001-00'); // false
Is.cnpj('12.ABC.345/01DE-35'); // true (CNPJ alfanumérico)
 
// Conversão
To.boolean('1'); // true
To.boolean('false'); // false
To.boolean('invalid'); // false
To.number('123.45'); // 123.45
 
// Formatação
Format.date('2025-03-02', 'dddd, dd MMMM yyyy', { locale: 'en-US' }); // "Sunday, 02 March 2025"
Format.ptBr.valorPorExtenso(100_000); // "cem mil"
 
// Utilitários gerais
Utils.getNestedValue({ user: { name: { first: 'John' } } }, 'user.name.first'); // "John"
 
const target = { user: { name: { first: 'John', last: 'Doe' } } };
 
Utils.setNestedValue(target, 'user.name.first', 'Jane');
Utils.setNestedValue(target, 'children[0].name', 'John');
Utils.setNestedValue(target, 'animals[0]', 'dog');
Utils.setNestedValue(target, 'animals[1]', 'cat');
 
// target agora é:
// {
//   user: { name: { first: 'Jane', last: 'Doe' } },
//   children: [{ name: 'John' }],
//   animals: ['dog', 'cat']
// }
```

```typescript
import { Format, Is, To, Utils } from "@heliomarpm/helpers";
```

## 📅 Tratamento de datas

Toda função que recebe uma data (`To.date`, `To.dateParts`, `Is.date`, `Format.date`, `Utils.dayOfYear`, ...) segue as mesmas regras:

| Entrada | Interpretada como |
| --- | --- |
| `Date` | o mesmo instante |
| `number` | timestamp em milissegundos |
| `'2025-03-02'` | meia-noite no fuso horário **local** (não UTC) |
| `'2025-03-02T10:30'`, `'2025-03-02 10:30:15'` | horário local |
| `'2025-03-02T10:30:00Z'`, `'2025-03-02T10:30:00-03:00'` | instante absoluto (UTC / offset) |
| `'02/03/2025'`, `'02/03/2025 10:30'` | `dd/MM/yyyy`, horário local |
| formatos textuais (ex.: saída de `Date#toString()`) | delegada ao motor JavaScript |

Datas impossíveis como `'2025-02-30'` são inválidas. `Format.date` exibe datas no fuso horário local, a menos que você passe `timeZoneUTC: true`.

## 📚 Referência da API

Veja a [documentação da API](https://heliomarpm.github.io/helpers) para uma lista completa das funções disponíveis e suas assinaturas.

<details>
  <summary>Helpers de Format</summary>

### Formatos Brasileiros (ptBr)

```typescript
Format.ptBr.cnpj("12345678000195"); // '12.345.678/0001-95'
Format.ptBr.cnpj("12ABC34501DE35"); // '12.ABC.345/01DE-35' (CNPJ alfanumérico)
Format.ptBr.cnpj("1234567890123400", "CNPJ inválido"); // 'CNPJ inválido'
 
Format.ptBr.cpf("12345678909"); // '123.456.789-09'
Format.ptBr.cpf("1234567890100", "CPF inválido"); // 'CPF inválido'
 
Format.ptBr.cep("12345678"); // '12345-678'
Format.ptBr.cep("1234567800", "CEP inválido"); // 'CEP inválido'
 
Format.ptBr.telefone("11999999999"); // '11 99999-9999'
Format.ptBr.telefone("999999999", "11"); // '11 99999-9999' (DDD padrão)
Format.ptBr.telefone("1199999999900", "Telefone inválido"); // 'Telefone inválido'
 
Format.ptBr.valorPorExtenso(1234); // 'mil duzentos e trinta e quatro'
Format.ptBr.valorPorExtenso(1200); // 'mil e duzentos'
```

Essas funções apenas formatam; use `Is.cpf` / `Is.cnpj` para validar os dígitos verificadores.

### Formatação de Datas

```typescript
Format.date(new Date(), "dd/MM/yyyy HH:mm:ss"); // '31/12/2023 23:59:59'
Format.date("2025-03-02", "dddd, dd MMMM yyyy", { locale: "en-US" }); // 'Sunday, 02 March 2025'
Format.date("2025-03-02", "dd [de] MMMM [de] yyyy", { locale: "pt-BR" }); // '02 de março de 2025'
Format.date("2025-03-02T13:00:00Z", "HH:mm", { timeZoneUTC: true }); // '13:00'
```

Opções: `locale` (padrão: locale do ambiente) e `timeZoneUTC` (padrão: `false`, ou seja, horário local).

#### Tokens suportados

| Token | Saída |
| --- | --- |
| `a` / `A` | `am`/`pm` em minúsculas / `AM`/`PM` em maiúsculas |
| `hh` / `h` | horas no formato 12h (`01-12` / `1-12`) |
| `HH` / `H` | horas no formato 24h (`00-23` / `0-23`) |
| `mm` | minutos (`00-59`) |
| `ss` | segundos (`00-59`) |
| `SSS` | milissegundos (`000-999`) |
| `yyyy` / `yy` | ano (`2024` / `24`) |
| `MMMM` / `MMM` | nome do mês (`January` / `Jan`) |
| `MM` / `M` | número do mês (`01-12` / `1-12`) |
| `dddd` / `ddd` | nome do dia da semana (`Sunday` / `Sun`) |
| `dd` / `d` | dia do mês (`01-31` / `1-31`) |
| `[texto]` | texto literal, não interpretado (ex.: `dd [de] MMMM`) |

Letras que também são tokens (`a`, `d`, `h`, `m`, `s`...) devem ser envolvidas em `[ ]` quando você as quiser como texto literal.

### Formatação de Números

```typescript
// Formatar moeda (padrão: BRL / pt-BR)
Format.currency(1234.56); // 'R$ 1.234,56'
Format.currency(1234.56, { locale: "en-US", currency: "USD" }); // '$1,234.56'
 
// Formatar número com duas casas decimais
Format.number(1234.56, "pt-BR"); // '1.234,56'
Format.number(1234.56, "en-US"); // '1,234.56'
 
// Abreviar um número (1.23K, 1.23M, etc.)
Format.abbreviateNumber(1234567); // '1.23M'
Format.abbreviateNumber(999_999); // '1M'
 
// Remover caracteres não numéricos de uma string
Format.onlyNumbers("abc123"); // '123'
 
// Preencher um número com zeros à esquerda para igualar a quantidade de dígitos de um valor de referência
Format.padZerosByRef(5, 100); // '005'
```

### Formatação de Strings

```typescript
// Capitalizar um nome, mantendo conjunções em minúsculas
Format.titleCase("john doe"); // 'John Doe'
Format.titleCase("MARIA DA SILVA"); // 'Maria da Silva'
 
// Gerar slug de uma string (acentos são removidos)
Format.slugify("Ação de Inverno!"); // 'acao-de-inverno'
 
// Mascarar parte de uma string com um único caractere: (value, maskChar, startIndex, finalIndex)
Format.maskIt("1234567890", "*", 3, 6); // '123***7890'
Format.maskItParts("Heliomar P. Marques", "*", 1); // 'H******* P. M******'
 
// Truncar um texto até um comprimento máximo e adicionar reticências
Format.truncate("Hello, world!", 9); // 'Hello,...'
Format.truncate("Texto curto", 11); // 'Texto curto'
 
// Interpolar um template com placeholders nomeados...
Format.interpolate("Olá, {name}!", { name: "John" }); // 'Olá, John!'
Format.interpolate("{user.name} tem {user.age} anos", { user: { name: "Ana", age: 30 } }); // 'Ana tem 30 anos'

// ...ou com placeholders posicionais
Format.interpolate("A soma de {0} e {1} é {2}.", 1, 2, 3); // 'A soma de 1 e 2 é 3.'
```

</details>

<details>
  <summary>Helpers de Is (Verificação de Tipos)</summary>

```typescript
Is.cpf("123.456.789-09"); // true. Também aceita '12345678909'
Is.cnpj("12.345.678/0001-95"); // true. Também aceita '12345678000195'
Is.cnpj("12.ABC.345/01DE-35"); // true. Formato alfanumérico, em vigor desde 01/07/2026
Is.numeric("123"); // true
Is.equals({ a: 1, b: [1, 2] }, { b: [1, 2], a: 1 }); // true (comparação profunda)
Is.equals([1, 2, 3], [3, 2, 1], true); // true (ignorando a ordem do array)
Is.date("2023-12-31"); // true
Is.date("2025-02-30"); // false
Is.dateBetween(new Date("2022-01-15"), new Date("2022-01-01"), new Date("2022-01-31")); // true (inclusivo)
Is.nullOrEmpty(""); // true. null, undefined, [], {}, Set/Map vazio, strings em branco
Is.nullOrEmpty(0); // false
Is.object({}); // true
Is.email("user@example.com"); // true
Is.odd(123); // true
Is.even(123); // false
Is.uuid("12345678-1234-1234-1234-123456789012"); // true (apenas formato)
Is.uuid("12345678-1234-4234-a234-123456789012", 4); // true (também verifica versão e variante)
Is.promise(new Promise(() => {})); // true (qualquer thenable)
Is.function(() => {}); // true
Is.url("https://example.com"); // true (apenas http e https)
Is.json('{"name": "John", "age": 30}'); // true
Is.leapYear(2024); // true
 
// Verificações de SO e Arquitetura (todas `false` fora do Node)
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
  <summary>Helpers de To (Conversão)</summary>

```typescript
To.boolean("true"); // true
To.boolean("0.0"); // false
To.number("123.45"); // 123.45
To.number("abc"); // NaN
To.date("2025-03-02"); // Date em 2025-03-02 00:00 (horário local)
To.date("02/03/2025"); // Date em 2025-03-02 00:00 (dd/MM/yyyy)
To.date(1793456000000); // Date a partir de um timestamp
To.dateParts("2025-03-02 10:30:15"); // { year: 2025, month: 3, day: 2, hour: 10, minute: 30, second: 15, timestamp: ... }
To.dictionary(jsonObject); // Converte para Record<string, T>
```

</details>

<details>
  <summary>Helpers de Utils</summary>

```typescript
// Documentos brasileiros (útil para dados de teste)
Utils.gerarCPF(); // '12345678909'
Utils.gerarCPF({ formatted: true }); // '123.456.789-09'
Utils.gerarCNPJ(); // '12345678000195'
Utils.gerarCNPJ({ alfanumerico: true, formatted: true }); // '12.ABC.345/01DE-35'
 
// Arrays
Utils.sortBy(["name", "-age"]); // Função de comparação para Array#sort ('-' = decrescente)
Utils.orderBy(array, "key", "asc"); // Retorna um novo array ordenado (não muta o original)
Utils.groupBy(
  [
    { name: "Alice", age: 30 },
    { name: "Bob", age: 25 },
  ],
  (person) => person.age,
); // { 25: [{ name: 'Bob', age: 25 }], 30: [{ name: 'Alice', age: 30 }] }
Utils.chunk([1, 2, 3, 4, 5], 2); // [[1, 2], [3, 4], [5]]
 
// Objetos
Utils.getNestedValue(obj, "user.name"); // Obtém valor aninhado ('a.b' ou 'a.b[0].c')
Utils.setNestedValue(obj, "user.name", value); // Define valor aninhado, criando nós ausentes
Utils.omit({ id: 1, name: "John", age: 30 }, ["name", "age"]); // { id: 1 }
Utils.pick({ id: 1, name: "John", age: 30 }, ["name", "age"]); // { name: 'John', age: 30 }
Utils.deepOmit({ id: 1, items: [{ name: "item 1" }, { name: "item 2" }] }, ["items.0"]); // { id: 1, items: [{ name: 'item 2' }] }
Utils.deepPick({ id: 1, items: [{ name: "item 1" }, { name: "item 2" }] }, ["id", "items.0"]); // { id: 1, items: [{ name: 'item 1' }] }
 
// Valores
Utils.ifNull(value, defaultValue); // Coalescência nula
Utils.ifNullOrEmpty(value, value2, defaultValue); // Primeiro valor que não seja null, undefined ou vazio
Utils.randomNum(1, 10); // Inteiro aleatório entre 1 e 10
Utils.randomValue(["a", "b", "c"]); // Item aleatório de um array
Utils.clamp(5, 1, 10); // 5
 
// Identificadores
Utils.UUIDv4(); // '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d'
Utils.UUIDv7(); // UUID ordenado por tempo, estritamente crescente dentro de um processo
 
// Datas
Utils.months({ locale: "pt-BR", month: "long" }); // ['Janeiro', 'Fevereiro', ...]
Utils.weekdays({ locale: "pt-BR", weekday: "long" }); // ['Domingo', 'Segunda-feira', ...]
Utils.dayOfYear("2025-02-15"); // 46
Utils.weekOfYear("2022-01-01"); // 52 (semana ISO 8601)
Utils.daysInMonth(2024, 2); // 29
Utils.easterDate(2025); // Date para 2025-04-20
 
// Assíncrono e funções
Utils.sleep(1000); // Aguarda por 1 segundo
Utils.retry(fn, { retries: 5, delay: 500, onRetry: (error, attempt) => console.log(`Tentativa ${attempt} falhou: ${error.message}`) }); // 'retries' = número máximo de tentativas
Utils.memoize(fn, { maxSize: 100 }); // Memoriza função (chave de cache customizada via `key`)
Utils.debounce(fn, 100); // Função com debounce, com .cancel()
Utils.throttle(fn, 100); // Função com throttle, com .cancel()
Utils.once(fn); // Função que executa apenas uma vez
Utils.pipe(fn1, fn2, fn3); // Composição da esquerda para a direita
Utils.compose(fn1, fn2, fn3); // Composição da direita para a esquerda
```

</details>

## 📦 Scripts do Projeto

- `npm run check` — executa formatador, linter e ordenação de imports nos arquivos
- `npm run format` — executa o formatador em um conjunto de arquivos
- `npm run lint` — executa verificações em um conjunto de arquivos
- `npm run test` — executa os testes unitários
- `npm run test:c` — executa os testes unitários com cobertura
- `npm run docs:dev` — executa a documentação localmente
- `npm run commit` — executa a verificação de conventional commits
- `npm run release:test` — executa uma simulação (dry run) do semantic release
- `npm run build` — gera o build da biblioteca

## 📦 Dependências

✅ Zero dependências de runtime | Leve e segura  
🔄 Todas as devDependencies estão fixadas em versões exatas

## 📚 Documentação

- 🤝 **[Contribuindo](./docs/CONTRIBUTING.md)** — Conventional Commits e suíte de testes.
- 📜 **[Código de Conduta](./docs/CODE_OF_CONDUCT.md)** — Diretrizes da comunidade.

---

## 🤝 Contribuição e Suporte

Contribuições são bem-vindas, de diversas formas:

- ⭐ Dê uma estrela no repositório
- 🐞 Reporte bugs
- 💡 Sugira recursos ou novos helpers
- 🧾 Melhore a documentação
- 📢 Compartilhe o projeto

_Obrigado a todos que já contribuíram:_

[![Contributors](https://contrib.rocks/image?repo=heliomarpm/helpers)](https://github.com/heliomarpm/helpers/graphs/contributors)

## 💵 Apoie o Projeto

Se o `Helpers` ajuda você, considere apoiar o seu desenvolvimento:

[![GitHub Sponsors][url-github-sponsors-badge]][url-github-sponsors]
[![PayPal][url-paypal-badge]][url-paypal]
[![Ko-fi][url-kofi-badge]][url-kofi]
[![Liberapay][url-liberapay-badge]][url-liberapay]

## 📝 Licença

Distribuído sob a licença [MIT License](https://github.com/heliomarpm/helpers/blob/main/LICENSE) © [Heliomar P. Marques](https://github.com/heliomarpm). [🔝](#top)

Sinta-se à vontade para usar, personalizar e estender esses recursos em seus próprios ambientes de desenvolvimento.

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
[url-downloads-badge-m]: https://img.shields.io/npm/dm/@heliomarpm/helpers.svg
[url-npm]: https://www.npmjs.com/package/@heliomarpm/helpers
[url-npm-badge]: https://img.shields.io/npm/v/@heliomarpm/helpers.svg

[stack-badge]: https://img.shields.io/github/package-json/dependency-version/heliomarpm/helpers/dev/typescript
[url-license]: https://github.com/heliomarpm/helpers/blob/main/LICENSE
[url-license-badge]: https://img.shields.io/badge/License-MIT-green.svg
