# MoneyMate

A currency converter for more than 150 currencies, with rate history. Each currency gets its own banknote ink and engraving, drawn from its code.

React and TypeScript, built with Vite. Rates come from [Frankfurter](https://frankfurter.dev/), which needs no key.

## Run it

```sh
npm install
npm run dev
```

`npm run build` writes the site to `dist`, and `npm run typecheck` checks the types.

## Good to know

- You can type in either amount
- The address keeps the conversion, so `?from=PLN&to=EUR&amount=250` can be shared
- The last rates are kept on the device and shown with their date when there is no connection
- The interface comes in Polish and English (`src/lib/i18n.ts`)

Bitter and Source Sans 3 are used under the SIL Open Font License.
