import type { Adapter } from '@payloadcms/plugin-cloud-storage/types'

import { getStore } from '@netlify/blobs'
import { getStorageFilePath } from '@payloadcms/plugin-cloud-storage/utilities'
import { UPLOAD_CONTENT_SECURITY_POLICY } from 'payload/internal'

export const netlifyBlobsAdapter: Adapter = ({ collection, prefix }) => {
  const store = () => getStore(collection.slug)

  return {
    name: 'netlify-blobs',
    handleUpload: async ({ file, storageFilePath }) => {
      await store().set(storageFilePath, new Blob([new Uint8Array(file.buffer)]), {
        metadata: { contentType: file.mimeType },
      })
    },
    handleDelete: async ({ storageFilePath }) => {
      await store().delete(storageFilePath)
    },
    staticHandler: async (req, { doc, params: { filename } }) => {
      const key = await getStorageFilePath({
        collection,
        collectionPrefix: prefix,
        doc,
        filename,
        prefixQueryParam: req.searchParams.get('prefix') ?? undefined,
        req,
      })
      const entry = await store().getWithMetadata(key, { type: 'blob' })
      if (!entry) return new Response(null, { status: 404 })

      const contentType = String(entry.metadata.contentType || 'application/octet-stream')
      let headers = new Headers({
        'Content-Length': String(entry.data.size),
        'Content-Type': contentType,
      })
      if (contentType.includes('xml')) {
        headers.set('Content-Security-Policy', UPLOAD_CONTENT_SECURITY_POLICY)
      }
      const upload = typeof collection.upload === 'object' ? collection.upload : undefined
      headers = upload?.modifyResponseHeaders?.({ headers }) || headers
      // Netlify's CDN never caches function responses without this header, so every image
      // request would run the server function and spend credits.
      headers.set('Netlify-CDN-Cache-Control', 'public, max-age=86400, durable')

      return new Response(entry.data, { headers })
    },
  }
}
