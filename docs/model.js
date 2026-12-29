/* recommender.py, moved from pandas to the browser: same search, same ranking, same limits. */
const SMALL = new Set(['a', 'an', 'and', 'of', 'the', 'in', 'on', 'to', 'for', 'at', 'by', 'or']);
export const title = (t) => t.split(' ').map((w, i) => (i && SMALL.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1))).join(' ');

export function makeRecommender(books) {
  const genres = [...new Set(books.flatMap((b) => b.g.split(',').map((g) => g.trim())))].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  const byGenre = (list, n = 5) => {
    const want = list.map((g) => g.toLowerCase()), seen = new Set();
    return books.filter((b) => want.some((g) => b.g.toLowerCase().includes(g)))
      .sort((a, b) => b.r - a.r)
      .filter((b) => !seen.has(b.t) && seen.add(b.t))
      .slice(0, n);
  };
  const find = (q) => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return words.length ? books.find((b) => words.every((w) => b.t.toLowerCase().includes(w))) ?? null : null;
  };
  const similar = (q, n = 5) => {
    const b = find(q);
    return b ? byGenre(b.g.split(',').map((g) => g.trim()), n + 1).filter((x) => x.t !== b.t).slice(0, n) : [];
  };
  return { genres, byGenre, find, similar };
}
