# Agent guidelines

## Translations

The app is available in English, Portuguese (Portugal), French, German, Italian, Spanish and Dutch. All copy lives in `src/assets/i18n/<lang>.json` (ngx-translate keys; `en.json` is the source). `ng serve` loads those JSON files at runtime. Production builds don't read them: `npm run i18n:compile` turns them into `src/locale/compiled-messages.ts` and `src/locale/messages.<lang>.xlf`, and `ng build` makes one app per language from those files.

- Mark every user-visible text with a key: `{{ 'key' | translate }}` in templates, `translateService.instant('key')` in TypeScript. That includes `aria-label`, `title`, `placeholder` and `alt` (`[attr.aria-label]="'key' | translate"`, `[alt]="'key' | translate"`), plus snackbars, dialogs, validation and error messages
- Brand and product names (Linpura, Facebook, Instagram) stay as they are; put them in a message through a param when they sit inside a sentence: `'footer.onNetwork' | translate: { brand: 'Linpura', network: 'Facebook' }`
- Pass values as named params: `"Showing {{count}} members"` with `translate: { count: n }`. Every language must use the same param names as English
- Don't give an icon-only button an English `aria-label`; use a translated one. A button that shows translated text needs no `aria-label` or `title`, because the text is its accessible name
- Keep icons and markup out of messages: translate only the text, in its own `<span>`. Use `[innerHTML]` only for messages that need inline emphasis, as the existing validation messages do
- Counts take a singular form: add `<key>One` next to `<key>` (keep `{{count}}` in both) and choose between them with `countKey`. In templates write `{{ 'blockedCount' | countKey: n | translate: { count: n } }}` (`CountKeyPipe` from `src/app/utils/count-key.ts`), and in TypeScript write `instant(countKey('blockedCount', n, translateService.getCurrentLang()), { count: n })`. It follows each language's rules (0 is singular in French). Never use `(s)` or `count === 1` checks
- Write each sentence as one message. Don't join keys (`{{ 'a' | translate }} {{ 'b' | translate }}`) or concatenate translated strings in TypeScript, because word order differs between languages. For a different sentence per case use separate keys and `@if`/`@switch`
- Name keys after where and what they are (`chatScreen.sendPhoto`, `profileEdit.requiredMissing`) and add new keys to the group of the screen that uses them
- When you add or change a text, add or change it in all seven JSON files, then run `npm run i18n:compile`. `npm run check-i18n` (also run by `npm run build`) fails when a language is missing a key, has an empty text or a different `{{param}}`, or when the compiled files are out of date
- The legal pages under `src/app/components/admin/signup/i18n/<lang>/` are whole HTML pages per language; change every language's copy
