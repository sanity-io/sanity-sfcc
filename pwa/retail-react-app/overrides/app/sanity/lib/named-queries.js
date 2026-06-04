/**
 * Named-query allow-list for the Sanity HTTP proxy.
 *
 * SECURITY: The proxy endpoint at `POST /api/sanity/query/:name` (defined in
 * ssr.js) executes ONLY the queries registered in this map. Clients never
 * send raw GROQ — they reference a query by name. This eliminates the
 * GROQ-injection / draft-exfiltration vector flagged as BLOCKER-4 in
 * SECURITY_REVIEW.md.
 *
 * ─── HOW TO ADD A NEW NAMED QUERY ───────────────────────────────────────
 * 1. Define the GROQ string with `defineQuery()` in `./queries.js`:
 *      export const FOOTER_QUERY = defineQuery(`*[_type == "footer"][0]{...}`)
 * 2. Add it to NAMED_QUERIES below under a stable, URL-safe key:
 *      footer: FOOTER_QUERY
 * 3. Add a matching validator in `./named-query-params.js`. Validators MUST
 *    enumerate every accepted param, reject anything unexpected, and return a
 *    sanitized object (never the raw input).
 * 4. Call from a component:
 *      const {data} = useSanityQuery('footer', {locale: 'en_US'})
 *
 * Naming guidelines:
 *  - Use lowercase, alphanumeric + dashes ONLY (matches the Express
 *    path-param semantics and avoids encoding surprises).
 *  - Names are part of the public URL surface — pick a stable name and
 *    treat them like API contracts.
 * ─────────────────────────────────────────────────────────────────────────
 */
import {HOMEPAGE_QUERY, CATEGORY_QUERY, PRODUCT_QUERY} from './queries'

export const NAMED_QUERIES = {
    homepage: HOMEPAGE_QUERY,
    category: CATEGORY_QUERY,
    product: PRODUCT_QUERY
}

/**
 * Returns true iff `name` is a registered query in NAMED_QUERIES.
 * Uses `hasOwnProperty` to defeat prototype-pollution lookups
 * (e.g. `name === 'toString'`).
 *
 * @param {unknown} name
 * @returns {boolean}
 */
export const isValidQueryName = (name) =>
    typeof name === 'string' && Object.prototype.hasOwnProperty.call(NAMED_QUERIES, name)
