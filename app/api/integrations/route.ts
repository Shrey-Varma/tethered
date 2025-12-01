import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

// GET /api/integrations?project_id=xxx - Get all integrations for a project
export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const projectId = searchParams.get("project_id");

        if (!projectId) {
            return NextResponse.json(
                { error: "project_id parameter is required" },
                { status: 400 }
            );
        }

        const supabase = await createClient();

        // Check authentication
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        // Fetch integrations (RLS will ensure user can only access their own)
        const { data: integrations, error } = await supabase
            .from("integrations")
            .select("*")
            .eq("project_id", projectId)
            .order("created_at", { ascending: false });

        if (error) {
            console.error("Error fetching integrations:", error);
            return NextResponse.json(
                { error: "Failed to fetch integrations" },
                { status: 500 }
            );
        }

        return NextResponse.json({ integrations: integrations || [] });
    } catch (error) {
        console.error("Unexpected error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

// POST /api/integrations - Create a new integration
export async function POST(request: Request) {
    try {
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
        const { project_id, type, name, config, refresh_interval, position } = body;

        // Validation
        if (!project_id || !type || !name || !config) {
            return NextResponse.json(
                { error: "Missing required fields" },
                { status: 400 }
            );
        }

        // Validate refresh interval (minimum 30 seconds)
        const validRefreshInterval = Math.max(refresh_interval || 30, 30);

        // Create integration
        const { data: integration, error } = await supabase
            .from("integrations")
            .insert({
                project_id,
                type,
                name,
                config,
                refresh_interval: validRefreshInterval,
                position,
            })
            .select()
            .single();

        if (error) {
            console.error("Error creating integration:", error);
            return NextResponse.json(
                { error: "Failed to create integration" },
                { status: 500 }
            );
        }

        return NextResponse.json({ integration }, { status: 201 });
    } catch (error) {
        console.error("Unexpected error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
