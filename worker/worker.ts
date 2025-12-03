import { handleUnfurlRequest } from 'cloudflare-workers-unfurl'
import { AutoRouter, cors, error, IRequest } from 'itty-router'
import { handleAssetDownload, handleAssetUpload } from './assetUploads'
import { verifySupabaseToken, getSupabaseClient } from './supabaseAuth'
import { uniqueId } from 'tldraw'

// make sure our sync durable object is made available to cloudflare
export { TldrawDurableObject } from './TldrawDurableObject'

// CORS configuration - allow requests from your frontend
const { preflight, corsify } = cors({
	origin: '*', // In production, restrict to your domain: ['https://yourdomain.com', 'http://localhost:3000']
	allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
	allowHeaders: ['Content-Type', 'Authorization'],
})

// we use itty-router (https://itty.dev/) to handle routing. in this example we turn on CORS because
// we're hosting the worker separately to the client. you should restrict this to your own domain.
const router = AutoRouter<IRequest, [env: Env, ctx: ExecutionContext]>({
	before: [preflight], // Handle CORS preflight requests
	finally: [corsify],  // Add CORS headers to all responses
	catch: (e) => {
		console.error(e)
		return error(e)
	},
})
	// requests to /connect are routed to the Durable Object, and handle realtime websocket syncing
	.get('/api/connect/:roomId', (request, env) => {
		const id = env.TLDRAW_DURABLE_OBJECT.idFromName(request.params.roomId)
		const room = env.TLDRAW_DURABLE_OBJECT.get(id)
		return room.fetch(request.url, { headers: request.headers, body: request.body })
	})

	// Create a new room
	.post('/api/rooms', async (request, env) => {
		// Debug: Check if env variables are set
		console.log('SUPABASE_URL exists:', !!env.SUPABASE_URL)
		console.log('SUPABASE_ANON_KEY exists:', !!env.SUPABASE_ANON_KEY)

		if (!env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) {
			return error(500, `Missing env vars: SUPABASE_URL=${!!env.SUPABASE_URL}, SUPABASE_ANON_KEY=${!!env.SUPABASE_ANON_KEY}`)
		}

		const authHeader = request.headers.get('Authorization')
		const token = authHeader?.replace('Bearer ', '')

		if (!token) return error(401, 'Unauthorized')

		const user = await verifySupabaseToken(token, env.SUPABASE_URL, env.SUPABASE_ANON_KEY)
		if (!user) return error(401, 'Invalid token')

		const { name, visibility = 'private' } = (await request.json()) as {
			name: string
			visibility?: string
		}
		const roomId = uniqueId()

		console.log(`[CREATE ROOM] Creating room ${roomId} for user ${user.id} with name "${name}"`)

		const supabase = getSupabaseClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, token)

		// Create room in Supabase
		const { error: roomError } = await supabase.from('rooms').insert({
			id: roomId,
			name,
			owner_id: user.id,
			visibility,
		})

		if (roomError) {
			console.error(`[CREATE ROOM] Failed to create room: ${roomError.message}`)
			return error(500, roomError.message)
		}

		console.log(`[CREATE ROOM] Room ${roomId} created successfully in database`)

		// Add creator as owner
		const { error: memberError } = await supabase.from('room_members').insert({
			room_id: roomId,
			user_id: user.id,
			role: 'owner',
			added_by: user.id,
		})

		if (memberError) {
			console.error(`[CREATE ROOM] Failed to add owner to room_members: ${memberError.message}`)
			return error(500, memberError.message)
		}

		console.log(`[CREATE ROOM] Owner added to room_members successfully`)

		return { roomId, name, url: `/rooms/${roomId}` }
	})

	// Get user's rooms (for dashboard)
	.get('/api/user/rooms', async (request, env) => {
		const authHeader = request.headers.get('Authorization')
		const token = authHeader?.replace('Bearer ', '')

		if (!token) return error(401, 'Unauthorized')

		const user = await verifySupabaseToken(token, env.SUPABASE_URL, env.SUPABASE_ANON_KEY)
		if (!user) return error(401, 'Invalid token')

		const supabase = getSupabaseClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, token)

		// Get rooms where user is a member
		const { data, error: queryError } = await supabase
			.from('room_members')
			.select(
				`
          role,
          room_id,
          rooms (
            id,
            name,
            visibility,
            created_at
          )
        `
			)
			.eq('user_id', user.id)

		if (queryError) return error(500, queryError.message)

		const rooms = data.map((item: any) => ({
			roomId: item.room_id,
			role: item.role,
			...item.rooms,
		}))

		return { rooms }
	})

	// Get room details with members
	.get('/api/rooms/:roomId', async (request, env) => {
		const authHeader = request.headers.get('Authorization')
		const token = authHeader?.replace('Bearer ', '')

		if (!token) return error(401, 'Unauthorized')

		const user = await verifySupabaseToken(token, env.SUPABASE_URL, env.SUPABASE_ANON_KEY)
		if (!user) return error(401, 'Invalid token')

		const { roomId } = request.params
		console.log(`[GET ROOM] Fetching room ${roomId} for user ${user.id}`)

		const supabase = getSupabaseClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, token)

		// Get room details
		const { data: room, error: roomError } = await supabase
			.from('rooms')
			.select('*')
			.eq('id', roomId)
			.single()

		if (roomError) {
			console.error(`[GET ROOM] Failed to fetch room ${roomId}:`, roomError)
			return error(404, `Room not found: ${roomError.message}`)
		}

		console.log(`[GET ROOM] Found room ${roomId}:`, room)

		// Get members with user info
		const { data: members, error: membersError } = await supabase
			.from('room_members')
			.select('user_id, role, added_at')
			.eq('room_id', roomId)

		if (membersError) {
			console.error(`[GET ROOM] Failed to fetch members for room ${roomId}:`, membersError)
			return error(500, membersError.message)
		}

		console.log(`[GET ROOM] Found ${members?.length || 0} members for room ${roomId}`)

		// Try to get email info from profiles table (if it exists)
		let membersWithEmails = members
		try {
			const { data: profiles } = await supabase
				.from('profiles')
				.select('id, email')
				.in('id', members?.map((m: any) => m.user_id) || [])

			if (profiles && profiles.length > 0) {
				membersWithEmails = members?.map((m: any) => {
					const profile = profiles.find((p: any) => p.id === m.user_id)
					return { ...m, email: profile?.email }
				})
				console.log(`[GET ROOM] Added email info for ${profiles.length} members`)
			}
		} catch (e) {
			console.log(`[GET ROOM] Profiles table not available, skipping email fetch`)
		}

		// Get current user's role
		const currentUserMember = membersWithEmails?.find((m: any) => m.user_id === user.id)

		return {
			room,
			members: membersWithEmails,
			currentUserRole: currentUserMember?.role || null,
		}
	})

	// Update room settings
	.put('/api/rooms/:roomId', async (request, env) => {
		const authHeader = request.headers.get('Authorization')
		const token = authHeader?.replace('Bearer ', '')

		if (!token) return error(401, 'Unauthorized')

		const user = await verifySupabaseToken(token, env.SUPABASE_URL, env.SUPABASE_ANON_KEY)
		if (!user) return error(401, 'Invalid token')

		const { roomId } = request.params
		const updates = (await request.json()) as { name?: string; visibility?: string }
		const supabase = getSupabaseClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, token)

		// Check if user is owner
		const { data: room } = await supabase
			.from('rooms')
			.select('owner_id')
			.eq('id', roomId)
			.single()

		if (!room || room.owner_id !== user.id) {
			return error(403, 'Only the owner can update room settings')
		}

		// Update room
		const { error: updateError } = await supabase
			.from('rooms')
			.update(updates)
			.eq('id', roomId)

		if (updateError) return error(500, updateError.message)

		return { success: true }
	})

	// Delete room and associated data
	.delete('/api/rooms/:roomId', async (request, env) => {
		const authHeader = request.headers.get('Authorization')
		const token = authHeader?.replace('Bearer ', '')

		if (!token) return error(401, 'Unauthorized')

		const user = await verifySupabaseToken(token, env.SUPABASE_URL, env.SUPABASE_ANON_KEY)
		if (!user) return error(401, 'Invalid token')

		const { roomId } = request.params
		const supabase = getSupabaseClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, token)

		// Check if user is owner
		const { data: room } = await supabase
			.from('rooms')
			.select('owner_id')
			.eq('id', roomId)
			.single()

		if (!room || room.owner_id !== user.id) {
			return error(403, 'Only the owner can delete a room')
		}

		// Delete room assets from R2 bucket
		try {
			const list = await env.TLDRAW_BUCKET.list({ prefix: `${roomId}/` })
			for (const object of list.objects) {
				await env.TLDRAW_BUCKET.delete(object.key)
			}
		} catch (e) {
			console.error('Error deleting room assets:', e)
		}

		// Delete room (cascades to room_members due to FK)
		const { error: deleteError } = await supabase.from('rooms').delete().eq('id', roomId)

		if (deleteError) return error(500, deleteError.message)

		return { success: true }
	})

	// Add user to room
	.post('/api/rooms/:roomId/members', async (request, env) => {
		const authHeader = request.headers.get('Authorization')
		const token = authHeader?.replace('Bearer ', '')

		if (!token) return error(401, 'Unauthorized')

		const user = await verifySupabaseToken(token, env.SUPABASE_URL, env.SUPABASE_ANON_KEY)
		if (!user) return error(401, 'Invalid token')

		const { roomId } = request.params
		const { email, role } = (await request.json()) as { email: string; role: string }

		const supabase = getSupabaseClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, token)

		// Check if current user is owner
		const { data: room } = await supabase
			.from('rooms')
			.select('owner_id')
			.eq('id', roomId)
			.single()

		if (!room || room.owner_id !== user.id) {
			return error(403, 'Only owners can add members')
		}

		// Look up user by email in profiles table
		console.log(`[ADD MEMBER] Looking up user with email ${email}`)
		const { data: targetUser, error: userError } = await supabase
			.from('profiles')
			.select('id')
			.eq('email', email)
			.single()

		if (userError || !targetUser) {
			console.error(`[ADD MEMBER] User not found:`, userError)
			return error(404, 'User not found with that email. Make sure they have signed up first.')
		}

		console.log(`[ADD MEMBER] Found user ${targetUser.id} for email ${email}`)

		// Add member
		const { error: insertError } = await supabase.from('room_members').insert({
			room_id: roomId,
			user_id: targetUser.id,
			role,
			added_by: user.id,
		})

		if (insertError) {
			if (insertError.code === '23505') {
				return error(400, 'User is already a member')
			}
			return error(500, insertError.message)
		}

		return { success: true, userId: targetUser.id }
	})

	// Update member role
	.put('/api/rooms/:roomId/members/:userId', async (request, env) => {
		const authHeader = request.headers.get('Authorization')
		const token = authHeader?.replace('Bearer ', '')

		if (!token) return error(401, 'Unauthorized')

		const user = await verifySupabaseToken(token, env.SUPABASE_URL, env.SUPABASE_ANON_KEY)
		if (!user) return error(401, 'Invalid token')

		const { roomId, userId } = request.params
		const { role } = (await request.json()) as { role: string }
		const supabase = getSupabaseClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, token)

		// Check if current user is owner
		const { data: room } = await supabase
			.from('rooms')
			.select('owner_id')
			.eq('id', roomId)
			.single()

		if (!room || room.owner_id !== user.id) {
			return error(403, 'Only owners can update member roles')
		}

		// Can't change owner's role
		if (userId === room.owner_id) {
			return error(400, "Cannot change owner's role")
		}

		// Update role
		const { error: updateError } = await supabase
			.from('room_members')
			.update({ role })
			.eq('room_id', roomId)
			.eq('user_id', userId)

		if (updateError) return error(500, updateError.message)

		return { success: true }
	})

	// Remove member from room
	.delete('/api/rooms/:roomId/members/:userId', async (request, env) => {
		const authHeader = request.headers.get('Authorization')
		const token = authHeader?.replace('Bearer ', '')

		if (!token) return error(401, 'Unauthorized')

		const user = await verifySupabaseToken(token, env.SUPABASE_URL, env.SUPABASE_ANON_KEY)
		if (!user) return error(401, 'Invalid token')

		const { roomId, userId } = request.params
		const supabase = getSupabaseClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, token)

		// Check if current user is owner or removing themselves
		const { data: room } = await supabase
			.from('rooms')
			.select('owner_id')
			.eq('id', roomId)
			.single()

		if (!room) return error(404, 'Room not found')

		// Can't remove the owner
		if (userId === room.owner_id) {
			return error(400, 'Cannot remove the room owner')
		}

		// Only owner can remove others, but users can remove themselves
		if (room.owner_id !== user.id && userId !== user.id) {
			return error(403, 'Only owners can remove members')
		}

		// Remove member
		const { error: deleteError } = await supabase
			.from('room_members')
			.delete()
			.eq('room_id', roomId)
			.eq('user_id', userId)

		if (deleteError) return error(500, deleteError.message)

		return { success: true }
	})

	// assets can be uploaded to the bucket under /uploads:
	.post('/api/uploads/:uploadId', handleAssetUpload)

	// they can be retrieved from the bucket too:
	.get('/api/uploads/:uploadId', handleAssetDownload)

	// bookmarks need to extract metadata from pasted URLs:
	.get('/api/unfurl', handleUnfurlRequest)
	.all('*', () => {
		return new Response('Not found', { status: 404 })
	})

export default {
	fetch: router.fetch,
}
