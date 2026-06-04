import {createQueryStore} from '@sanity/react-loader'
import {useQuery as useReactQuery} from '@tanstack/react-query'
import {createPublishedClient} from './server'
import {NAMED_QUERIES, isValidQueryName} from './named-queries'

const {useLiveMode, useQuery, loadQuery, setServerClient} = createQueryStore({
    client: false,
    ssr: true
})

// Set the default published client at module init time on the server.
// This MUST happen in the app bundle (not ssr.js) so it targets the same
// module instance of @sanity/react-loader that the components use.
if (typeof window === 'undefined') {
    setServerClient(createPublishedClient())
}

export {useLiveMode, loadQuery, setServerClient}

// Sentinel GROQ used when the caller passes an unknown query name in
// production. It evaluates to nothing, so even if a hook somehow runs with
// it, no real data is fetched. Live-mode subscriptions for this string are
// equally inert.
const NOOP_QUERY = '*[false][0]'

/**
 * Hook for fetching Sanity content via the named-query allow-list.
 *
 * @param {string} queryName - A key registered in `NAMED_QUERIES`
 *   (see `./named-queries.js`). Pass a STATIC LITERAL — typos are caught
 *   at first render in dev.
 * @param {object} params - Query parameters; must match the validator in
 *   `./named-query-params.js` for `queryName`.
 * @param {{enabled?: boolean}} [options]
 *
 * To add a new named query:
 *   1. Define the GROQ in `./queries.js`.
 *   2. Register it in `./named-queries.js` under a stable name.
 *   3. Add a validator in `./named-query-params.js`.
 *   4. Call: `useSanityQuery('myName', {param: value})`.
 */
export const useSanityQuery = (queryName, params, {enabled = true} = {}) => {
    const isServer = typeof window === 'undefined'
    const valid = isValidQueryName(queryName)

    // Fail-fast in dev to catch typos at first render. Throwing happens
    // BEFORE any hooks are called this render, so hook order stays consistent.
    if (!valid && process.env.NODE_ENV !== 'production') {
        throw new Error(`Unknown Sanity query name: ${queryName}`)
    }
    const query = valid ? NAMED_QUERIES[queryName] : NOOP_QUERY
    const effectiveEnabled = enabled && valid

    const {data: initial} = useReactQuery({
        queryKey: ['sanity', queryName, params],
        queryFn: async () => {
            if (isServer) {
                return loadQuery(query, params)
            }
            const res = await fetch(
                `/api/sanity/query/${encodeURIComponent(queryName)}`,
                {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({params})
                }
            )
            if (!res.ok) throw new Error('Sanity query failed')
            return res.json()
        },
        enabled: effectiveEnabled
    })

    const liveData = useQuery(query, params, {
        initial: effectiveEnabled ? initial : undefined
    })

    return {data: effectiveEnabled ? liveData.data : undefined}
}
