import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { WhiteboardEditor } from "./components/WhiteboardEditor";

export default async function WhiteboardPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const supabase = await createClient();

    // Check authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
        return redirect("/login");
    }

    // Fetch project
    const { data: project, error } = await supabase
        .from("projects")
        .select("*")
        .eq("id", id)
        .single();

    if (error || !project) {
        return redirect("/dashboard");
    }

    return (
        <WhiteboardEditor
            projectId={project.id}
            projectName={project.name}
            initialData={project.tldraw_data || {}}
        />
    );
}
