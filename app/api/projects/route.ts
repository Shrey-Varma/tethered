import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

// GET /api/projects - Fetch all projects for the current user
export async function GET() {
    try {
        const supabase = await createClient();

        // Check if user is authenticated
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        // Fetch user's projects
        const { data: projects, error } = await supabase
            .from("projects")
            .select("*")
            .eq("user_id", user.id)
            .order("updated_at", { ascending: false });

        if (error) {
            console.error("Error fetching projects:", error);
            return NextResponse.json(
                { error: "Failed to fetch projects" },
                { status: 500 }
            );
        }

        return NextResponse.json({ projects });
    } catch (error) {
        console.error("Unexpected error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

// POST /api/projects - Create a new project
export async function POST(request: Request) {
    try {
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
        const { name } = body;

        if (!name || typeof name !== "string" || name.trim().length === 0) {
            return NextResponse.json(
                { error: "Project name is required" },
                { status: 400 }
            );
        }

        // Create new project
        const { data: project, error } = await supabase
            .from("projects")
            .insert({
                user_id: user.id,
                name: name.trim(),
                tldraw_data: {},
            })
            .select()
            .single();

        if (error) {
            console.error("Error creating project:", error);
            return NextResponse.json(
                { error: "Failed to create project" },
                { status: 500 }
            );
        }

        return NextResponse.json({ project }, { status: 201 });
    } catch (error) {
        console.error("Unexpected error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
