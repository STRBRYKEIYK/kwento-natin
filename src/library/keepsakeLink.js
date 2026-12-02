import { LIB } from '../pages/libraryData.js';

// Resolve the page against the current shelf, including before its reorganization.
export function libraryHref(href) {
  for (const book of LIB) {
    const index = book.pages.findIndex(page => page.href === href);
    if (index >= 0) return `/?book=${book.id}&p=${index + 1}`;
  }
  return '/';
}
