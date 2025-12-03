/**
 * Get the Cloudflare Worker URL
 * In development: Use local wrangler dev server
 * In production: Use deployed worker URL
 */
export function getWorkerUrl(): string {
    // Check for explicit environment variable first
    if (process.env.NEXT_PUBLIC_WORKER_URL) {
        return process.env.NEXT_PUBLIC_WORKER_URL;
    }

    // Default to same origin (for when worker is proxied or local dev)
    if (typeof window !== 'undefined') {
        // In browser: check if we're in development
        if (window.location.hostname === 'localhost') {
            // Local development - use wrangler dev server
            return 'http://localhost:8787';
        }
        // Production - use same origin (assumes worker is on same domain or proxied)
        return window.location.origin;
    }

    // Server-side fallback
    return process.env.NEXT_PUBLIC_WORKER_URL || 'http://localhost:8787';
}
