import React, {useState, useEffect} from 'react'
import {Box, Button, Text, Flex} from '@salesforce/retail-react-app/app/components/shared/ui'
import {getPreviewToken, getPreviewPerspective} from '../lib/preview-token'

/**
 * Floating indicator shown when preview/draft mode is active outside of the
 * Presentation tool. Gives editors a clear signal that they're viewing draft
 * content and a one-click way to exit back to published mode.
 *
 * Reads the signed __sanity_preview cookie via document.cookie. In production
 * the cookie is httpOnly and this component will not render — editors are
 * expected to use the Sanity Presentation tool's own UI there.
 * In staging/dev, set the MRT env var SANITY_PREVIEW_COOKIE_JS_READABLE=true
 * to make the cookie JS-readable and re-enable this banner.
 */
export default function DraftModeIndicator() {
    const [preview, setPreview] = useState(null)

    useEffect(() => {
        if (window.self !== window.top) return
        const token = getPreviewToken()
        const perspective = getPreviewPerspective(token)
        if (perspective) {
            setPreview({perspective})
        }
    }, [])

    if (!preview) return null

    return (
        <Flex
            position="fixed"
            bottom={0}
            left={0}
            right={0}
            zIndex="banner"
            align="center"
            justify="space-between"
            bg="blue.900"
            color="white"
            px={{base: 4, md: 8}}
            py={3}
            boxShadow="0 -2px 10px rgba(0,0,0,0.15)"
        >
            <Flex align="center" gap={3}>
                <Box w={2} h={2} borderRadius="full" bg="orange.400" flexShrink={0} />
                <Text fontSize="sm">
                    You are viewing draft content. Changes may not be published yet.
                </Text>
            </Flex>
            <Button
                as="a"
                href="/api/preview/disable"
                size="sm"
                colorScheme="whiteAlpha"
                variant="outline"
                borderColor="whiteAlpha.400"
                color="white"
                _hover={{bg: 'whiteAlpha.200'}}
                flexShrink={0}
            >
                Exit draft mode
            </Button>
        </Flex>
    )
}
