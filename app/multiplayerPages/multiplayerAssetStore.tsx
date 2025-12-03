import { TLAssetStore, uniqueId } from 'tldraw'
import { createClient } from '@/utils/supabase/client'
import { getWorkerUrl } from '@/utils/worker'

// How does our server handle assets like images and videos?
export const multiplayerAssetStore: TLAssetStore = {
	// to upload an asset, we...
	async upload(_asset, file) {
		// Get the Supabase auth token
		const supabase = createClient()
		const {
			data: { session },
		} = await supabase.auth.getSession()
		const token = session?.access_token

		// ...create a unique name & URL...
		const id = uniqueId()
		const objectName = `${id}-${file.name}`.replace(/[^a-zA-Z0-9.]/g, '-')
		const workerUrl = getWorkerUrl()
		const url = `${workerUrl}/api/uploads/${objectName}`

		// ...POST it to our worker to upload it...
		const response = await fetch(url, {
			method: 'POST',
			body: file,
			headers: token
				? {
						Authorization: `Bearer ${token}`,
				  }
				: {},
		})

		if (!response.ok) {
			throw new Error(`Failed to upload asset: ${response.statusText}`)
		}

		// ...and return the URL to be stored with the asset record.
		// Store relative path, resolve will add the worker URL
		return { src: `/api/uploads/${objectName}` }
	},

	// to retrieve an asset, we can just use the same URL. you could customize this to add extra
	// auth, or to serve optimized versions / sizes of the asset.
	resolve(asset) {
		const src = asset.props.src
		// If it's already a full URL, return as-is
		if (src?.startsWith('http')) return src
		// Otherwise, prepend the worker URL
		return `${getWorkerUrl()}${src}`
	},
}
