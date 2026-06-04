/**
 * Per-named-query parameter validators for the Sanity HTTP proxy.
 *
 * Each validator function:
 *   - Receives whatever JSON the client posted in `req.body.params`.
 *   - Returns a NEW sanitized object containing ONLY the fields the GROQ
 *     query expects, OR `null` to signal rejection (the proxy then sends
 *     HTTP 400).
 *   - Must NEVER pass through `raw` — always rebuild the object so unknown
 *     fields cannot reach Sanity.
 *
 * ─── HOW TO ADD A VALIDATOR FOR A NEW NAMED QUERY ───────────────────────
 * 1. Decide the parameter contract. Look at the GROQ in `./queries.js` —
 *    each `$varName` reference is one expected param.
 * 2. Pick (or add) a regex constant that matches your data type. Examples:
 *      SFCC_ID_RE     — SFCC catalog IDs (categories, products)
 *      PAGE_DOC_ID_RE — Sanity document IDs / slug-shaped strings
 *      LOCALE_RE      — locale tags like 'en_US', 'fr_FR'  (add if needed)
 * 3. Add an entry under VALIDATORS keyed by your query name:
 *      footer: (p) =>
 *          p && typeof p.locale === 'string' && LOCALE_RE.test(p.locale)
 *              ? {locale: p.locale}
 *              : null
 * 4. NEVER trust the client. Validate type, shape, length, and character
 *    set. Reject silently with `null` — error messages should not leak
 *    schema details.
 *
 * Future migration:
 *   This file is the only place to swap if we adopt Zod / Yup / Joi.
 *   Keep the `validateParams(name, raw) -> sanitized | null` contract
 *   stable so callers in `ssr.js` don't need to change.
 * ─────────────────────────────────────────────────────────────────────────
 */

const SFCC_ID_RE = /^[A-Za-z0-9_\-.]{1,128}$/
const PAGE_DOC_ID_RE = /^[A-Za-z0-9_\-.]{1,64}$/

const VALIDATORS = {
    homepage: (p) =>
        p && typeof p.id === 'string' && PAGE_DOC_ID_RE.test(p.id) ? {id: p.id} : null,
    category: (p) =>
        p && typeof p.categoryId === 'string' && SFCC_ID_RE.test(p.categoryId)
            ? {categoryId: p.categoryId}
            : null,
    product: (p) =>
        p && typeof p.id === 'string' && PAGE_DOC_ID_RE.test(p.id) ? {id: p.id} : null
}

/**
 * Validate raw client params for a named query.
 * @param {string} name - Query name (must already pass `isValidQueryName`).
 * @param {unknown} raw - The body.params value from the request.
 * @returns {object | null} Sanitized params, or `null` if invalid / unknown.
 */
export const validateParams = (name, raw) => {
    const fn = VALIDATORS[name]
    return fn ? fn(raw) : null
}
