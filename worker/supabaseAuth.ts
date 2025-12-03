import { createClient } from '@supabase/supabase-js'

export interface SupabaseUser {
	id: string
	email: string
}

/**
 * Verifies a Supabase JWT token and returns the user information
 */
export async function verifySupabaseToken(
	token: string,
	supabaseUrl: string,
	supabaseAnonKey: string
): Promise<SupabaseUser | null> {
	const supabase = createClient(supabaseUrl, supabaseAnonKey, {
		global: {
			headers: {
				Authorization: `Bearer ${token}`,
			},
		},
	})

	// Verify the token and get user
	const {
		data: { user },
		error,
	} = await supabase.auth.getUser(token)

	if (error || !user) {
		console.error('Token verification failed:', error)
		return null
	}

	return {
		id: user.id,
		email: user.email || '',
	}
}

/**
 * Checks if a user has permission to access a specific room
 */
export async function checkRoomPermission(
	supabaseUrl: string,
	supabaseAnonKey: string,
	token: string,
	roomId: string
): Promise<{ hasAccess: boolean; role?: string }> {
	const supabase = createClient(supabaseUrl, supabaseAnonKey, {
		global: {
			headers: {
				Authorization: `Bearer ${token}`,
			},
		},
	})

	// Check if user has access to this room via room_members
	const { data, error } = await supabase
		.from('room_members')
		.select('role')
		.eq('room_id', roomId)
		.single()

	if (error || !data) {
		// Also check if room is public
		const { data: roomData } = await supabase
			.from('rooms')
			.select('visibility')
			.eq('id', roomId)
			.single()

		if (roomData?.visibility === 'public') {
			return { hasAccess: true, role: 'viewer' }
		}

		return { hasAccess: false }
	}

	return { hasAccess: true, role: data.role }
}

/**
 * Gets a Supabase client authenticated with the provided token
 */
export function getSupabaseClient(supabaseUrl: string, supabaseAnonKey: string, token: string) {
	return createClient(supabaseUrl, supabaseAnonKey, {
		global: {
			headers: {
				Authorization: `Bearer ${token}`,
			},
		},
	})
}
