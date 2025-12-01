import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

// GET /api/projects/[id] - Fetch a single project
export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const supabase = await createClient();

        // Check if user is authenticated
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        // Fetch project (RLS will ensure user can only access their own)
        const { data: project, error } = await supabase
            .from("projects")
            .select("*")
            .eq("id", id)
            .single();

        if (error) {
            if (error.code === "PGRST116") {
                return NextResponse.json(
                    { error: "Project not found" },
                    { status: 404 }
                );
            }
            console.error("Error fetching project:", error);
            return NextResponse.json(
                { error: "Failed to fetch project" },
                { status: 500 }
            );
        }

        return NextResponse.json({ project });
    } catch (error) {
        console.error("Unexpected error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

// PATCH /api/projects/[id] - Update a project
export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const supabase = await createClient();

        // Check if user is authenticated
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const body = await request.json();
        const { name, tldraw_data } = body;

        // Build update object
        const updates: { name?: string; tldraw_data?: any } = {};

        if (name !== undefined) {
            if (typeof name !== "string" || name.trim().length === 0) {
                return NextResponse.json(
                    { error: "Invalid project name" },
                    { status: 400 }
                );
            }
            updates.name = name.trim();
        }

        if (tldraw_data !== undefined) {
            updates.tldraw_data = tldraw_data;
        }

        if (Object.keys(updates).length === 0) {
            return NextResponse.json(
                { error: "No updates provided" },
                { status: 400 }
            );
        }

        // Update project (RLS will ensure user can only update their own)
        const { data: project, error } = await supabase
            .from("projects")
            .update(updates)
            .eq("id", id)
            .select()
            .single();

        if (error) {
            if (error.code === "PGRST116") {
                return NextResponse.json(
                    { error: "Project not found" },
                    { status: 404 }
                );
            }
            console.error("Error updating project:", error);
            return NextResponse.json(
                { error: "Failed to update project" },
                { status: 500 }
            );
        }

        return NextResponse.json({ project });
    } catch (error) {
        console.error("Unexpected error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

// DELETE /api/projects/[id] - Delete a project
export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const supabase = await createClient();

        // Check if user is authenticated
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        // Delete project (RLS will ensure user can only delete their own)
        const { error } = await supabase
            .from("projects")
            .delete()
            .eq("id", id);

        if (error) {
            console.error("Error deleting project:", error);
            return NextResponse.json(
                { error: "Failed to delete project" },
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
