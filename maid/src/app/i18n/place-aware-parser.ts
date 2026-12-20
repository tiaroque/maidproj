import { Injectable } from '@angular/core';
import {
  InterpolateFunction,
  InterpolationParameters,
  TranslateDefaultParser,
} from '@ngx-translate/core';
import { ptPlaceArticle } from '../utils/browse-locations';

/**
 * Contracts the Portuguese "em {{location}}" for places that take the article
 * ("no Porto", not "em Porto"). Only the Portuguese messages contain "em" before
 * the placeholder, so the other languages pass through unchanged.
 */
@Injectable()
export class PlaceAwareParser extends TranslateDefaultParser {
  override interpolate(
    expr: InterpolateFunction | string,
    params?: InterpolationParameters,
  ): string | undefined {
    const place = params?.['location'];
    const article = typeof place === 'string' ? ptPlaceArticle(place) : undefined;
    if (article && typeof expr === 'string') {
      expr = expr.replace(/\bem (\{\{\s*location\s*\}\})/g, `${article} $1`);
    }
    return super.interpolate(expr, params);
  }
}
