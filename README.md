<h1 align="center">br-validators</h1>

<p align="center">
  Validação e formatação de dados brasileiros em TypeScript.<br/>
  CPF, CNPJ (já com o novo formato alfanumérico), CEP, telefone e chaves Pix.
</p>

<p align="center">
  <a href="https://github.com/augustodmo/br-validators/actions/workflows/ci.yml"><img src="https://github.com/augustodmo/br-validators/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <a href="https://www.npmjs.com/package/@augustodmo/br-validators"><img src="https://img.shields.io/npm/v/@augustodmo/br-validators?color=0b7a3e" alt="npm" /></a>
  <img src="https://img.shields.io/badge/coverage-100%25-0b7a3e" alt="Cobertura 100%" />
  <img src="https://img.shields.io/badge/dependências-0-0b7a3e" alt="Zero dependências" />
  <a href="./LICENSE"><img src="https://img.shields.io/badge/licença-MIT-blue" alt="MIT" /></a>
</p>

---

## Por que mais uma lib de CPF?

Em julho de 2026 a Receita Federal começou a emitir **CNPJs alfanuméricos** (ex.: `12.ABC.345/01DE-35`). Boa parte das bibliotecas populares ainda valida só dígitos e rejeita esses documentos, o que quebra cadastro de empresa e emissão de nota.

Aproveitei para juntar num pacote só as validações que acabo reescrevendo em todo projeto, com o comportamento que eu espero delas:

- **Nunca lança exceção** para entrada inválida. `isValid(undefined)` é `false`, não um erro em produção.
- **Aceita a entrada como o usuário digita**: com ou sem pontuação, com espaços, `+55` ou não.
- **Máscara progressiva** no `format`, pronta para usar em `onChange` de formulário.
- **Zero dependências**, ESM + CommonJS, tipos inclusos, menos de 3 KB gzip.

## Instalação

```bash
npm install @augustodmo/br-validators
# ou
pnpm add @augustodmo/br-validators
```

## Uso rápido

```ts
import { cep, cnpj, cpf, phone, pix } from '@augustodmo/br-validators';

cpf.isValid('529.982.247-25');         // true
cnpj.isValid('12.ABC.345/01DE-35');    // true  (alfanumérico)
cep.region('87020-000');               // 'PR, SC'
phone.format('+5544998765432');        // '(44) 99876-5432'
pix.detectType('+55 44 99876-5432');   // 'phone'
```

## API

### `cpf`

| Função | Retorno | Descrição |
| --- | --- | --- |
| `isValid(value)` | `boolean` | Confere tamanho, dígitos repetidos e os dois dígitos verificadores. |
| `format(value)` | `string` | `000.000.000-00`. Com entrada parcial, aplica a máscara até onde der. |
| `strip(value)` | `string` | Apenas os dígitos. |
| `generate({ formatted? })` | `string` | CPF válido aleatório, para testes e seeds. |

```ts
cpf.format('5299822');      // '529.982.2'  (útil enquanto o usuário digita)
cpf.generate({ formatted: true }); // '723.564.306-44'
```

### `cnpj`

| Função | Retorno | Descrição |
| --- | --- | --- |
| `isValid(value)` | `boolean` | Valida os formatos numérico e alfanumérico. Não diferencia maiúsculas. |
| `isAlphanumeric(value)` | `boolean` | Indica se o CNPJ usa o formato novo. |
| `format(value)` | `string` | `00.000.000/0000-00`, com máscara progressiva. |
| `strip(value)` | `string` | Remove pontuação e converte letras para maiúsculas. |
| `generate({ formatted?, alphanumeric?, branch? })` | `string` | CNPJ válido aleatório. `branch` define o número da filial. |

<details>
<summary><b>Como funciona o dígito verificador alfanumérico</b></summary>

<br/>

Cada caractere vale o seu código ASCII menos 48. Dígitos continuam valendo o próprio número (`'7'` → 7) e letras vão de 17 a 42 (`'A'` → 17, `'Z'` → 42). Depois disso, o cálculo é o mesmo módulo 11 de sempre, com os mesmos pesos.

Por isso um único algoritmo valida os dois formatos: o CNPJ numérico é só um caso particular do alfanumérico. Os dois dígitos verificadores continuam sendo sempre numéricos.

</details>

### `cep`

| Função | Retorno | Descrição |
| --- | --- | --- |
| `isValid(value)` | `boolean` | Aceita `00000-000` ou `00000000`. Rejeita pontuação fora do padrão. |
| `format(value)` | `string` | `00000-000`, com máscara progressiva. |
| `strip(value)` | `string` | Apenas os dígitos. |
| `region(value)` | `CepRegion \| null` | Região postal dos Correios a partir do primeiro dígito. |

### `phone`

| Função | Retorno | Descrição |
| --- | --- | --- |
| `parse(value)` | `ParsedPhone \| null` | `{ ddd, number, type, state }`. Confere se o DDD existe. |
| `isValid(value, { type? })` | `boolean` | `type` pode ser `'mobile'` ou `'landline'`. |
| `format(value)` | `string \| null` | `(00) 00000-0000` ou `(00) 0000-0000`. |
| `toE164(value)` | `string \| null` | `+5544998765432`, o formato usado por Pix e APIs de SMS. |

```ts
phone.parse('(44) 99876-5432');
// { ddd: 44, number: '998765432', type: 'mobile', state: 'PR' }

phone.isValid('(20) 99876-5432'); // false, o DDD 20 não existe
phone.parse('(55) 99876-5432');   // DDD 55 (RS), não é confundido com o código do país
```

### `pix`

| Função | Retorno | Descrição |
| --- | --- | --- |
| `detectType(key)` | `PixKeyType \| null` | `'cpf' \| 'cnpj' \| 'email' \| 'phone' \| 'evp'` |
| `isValid(key, type?)` | `boolean` | Valida a chave e, opcionalmente, exige um tipo. |
| `normalize(key)` | `string \| null` | Forma canônica: documentos sem pontuação, telefone em E.164, e-mail e EVP em minúsculas. |

Seguindo as regras do DICT do Banco Central, chave de telefone **precisa** ter o `+55`. É isso que diferencia `44998765432` (que seria tratado como CPF) de `+5544998765432`.

```ts
pix.normalize(' Augusto@Exemplo.com.br '); // 'augusto@exemplo.com.br'
pix.normalize('+55 (44) 99876-5432');      // '+5544998765432'
pix.isValid('52998224725', 'cnpj');        // false
```

## Desenvolvimento

Requisitos: Node 20+ e pnpm.

```bash
pnpm install
pnpm test          # testes
pnpm coverage      # testes com cobertura (mínimo de 100%)
pnpm lint          # Biome
pnpm typecheck
pnpm build         # gera ESM, CJS e .d.ts em dist/
```

O versionamento usa [Changesets](https://github.com/changesets/changesets). Para propor uma mudança, rode `pnpm changeset`, descreva o que mudou e abra o PR. Ao entrar na `main`, o GitHub Actions abre o PR de release e publica no npm.

## Licença

[MIT](./LICENSE) © Augusto Eduardo
