import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

// GET /api/integrations/[id] - Get a single integration
export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const supabase = await createClient();

        // Check authentication
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        // Fetch integration
        const { data: integration, error } = await supabase
            .from("integrations")
            .select("*")
            .eq("id", id)
            .single();

        if (error) {
            if (error.code === "PGRST116") {
                return NextResponse.json(
                    { error: "Integration not found" },
                    { status: 404 }
                );
            }
            console.error("Error fetching integration:", error);
            return NextResponse.json(
                { error: "Failed to fetch integration" },
                { status: 500 }
            );
        }

        return NextResponse.json({ integration });
    } catch (error) {
        console.error("Unexpected error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

// PATCH /api/integrations/[id] - Update an integration
export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const supabase = await createClient();

        // Check authentication
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const body = await request.json();
        const { name, config, refresh_interval, position } = body;

        // Build update object
        const updates: any = {};

        if (name !== undefined) updates.name = name;
        if (config !== undefined) updates.config = config;
        if (position !== undefined) updates.position = position;
        if (refresh_interval !== undefined) {
            updates.refresh_interval = Math.max(refresh_interval, 30); // Min 30s
        }

        if (Object.keys(updates).length === 0) {
            return NextResponse.json(
                { error: "No updates provided" },
                { status: 400 }
            );
        }

        // Update integration
        const { data: integration, error } = await supabase
            .from("integrations")
            .update(updates)
            .eq("id", id)
            .select()
            .single();

        if (error) {
            if (error.code === "PGRST116") {
                return NextResponse.json(
                    { error: "Integration not found" },
                    { status: 404 }
                );
            }
            console.error("Error updating integration:", error);
            return NextResponse.json(
                { error: "Failed to update integration" },
                { status: 500 }
            );
        }

        return NextResponse.json({ integration });
    } catch (error) {
        console.error("Unexpected error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

// DELETE /api/integrations/[id] - Delete an integration
export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const supabase = await createClient();

        // Check authentication
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        // Delete integration
        const { error } = await supabase
            .from("integrations")
            .delete()
            .eq("id", id);

        if (error) {
            console.error("Error deleting integration:", error);
            return NextResponse.json(
                { error: "Failed to delete integration" },
                { status: 500 }
            );
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Unexpected error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
