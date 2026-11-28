import { Pipe, PipeTransform, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

const rules = new Map<string, Intl.PluralRules>();

/**
 * Picks the translation key for a count: `<key>One` when the language uses the
 * singular for `count` (1 in English, 0 and 1 in French), otherwise `key`.
 *
 *   translate.instant(countKey('blockedCount', n, lang), { count: n })
 */
export function countKey(
  key: string,
  count: number | string | null | undefined,
  lang: string,
): string {
  let rule = rules.get(lang);
  if (!rule) {
    // The app's Portuguese is European Portuguese, where only 1 is singular.
    rule = new Intl.PluralRules(lang === 'pt' ? 'pt-PT' : lang || 'en');
    rules.set(lang, rule);
  }
  return rule.select(Number(count ?? 0)) === 'one' ? `${key}One` : key;
}

/**
 * Template form of `countKey`, placed before the translate pipe:
 *
 *   {{ 'blockedCount' | countKey: n | translate: { count: n } }}
 */
@Pipe({ name: 'countKey', pure: false })
export class CountKeyPipe implements PipeTransform {
  private readonly translate = inject(TranslateService);

  transform(key: string, count: number | string | null | undefined): string {
    return countKey(key, count, this.translate.getCurrentLang() || 'en');
  }
}
