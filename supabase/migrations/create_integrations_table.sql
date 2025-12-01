-- Create integrations table for storing data source configurations
CREATE TABLE IF NOT EXISTS public.integrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    type TEXT NOT NULL, -- 'crypto', 'weather', 'github', 'custom_api', etc.
    name TEXT NOT NULL, -- User-friendly name for the integration
    config JSONB NOT NULL DEFAULT '{}'::jsonb, -- Integration-specific config (API endpoint, symbol, etc.)
    refresh_interval INTEGER DEFAULT 30, -- Refresh interval in seconds (min 30s)
    position JSONB, -- Widget position on canvas {x, y, width, height}
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index on project_id for faster queries
CREATE INDEX IF NOT EXISTS integrations_project_id_idx ON public.integrations(project_id);

-- Create index on type for filtering
CREATE INDEX IF NOT EXISTS integrations_type_idx ON public.integrations(type);

-- Enable Row Level Security
ALTER TABLE public.integrations ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view integrations for their projects" ON public.integrations;
DROP POLICY IF EXISTS "Users can create integrations for their projects" ON public.integrations;
DROP POLICY IF EXISTS "Users can update integrations for their projects" ON public.integrations;
DROP POLICY IF EXISTS "Users can delete integrations for their projects" ON public.integrations;

-- Create RLS policies
-- Users can only view integrations for projects they own
CREATE POLICY "Users can view integrations for their projects"
    ON public.integrations
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = integrations.project_id
            AND projects.user_id = auth.uid()
        )
    );

-- Users can only create integrations for projects they own
CREATE POLICY "Users can create integrations for their projects"
    ON public.integrations
    FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = integrations.project_id
            AND projects.user_id = auth.uid()
        )
    );

-- Users can only update integrations for projects they own
CREATE POLICY "Users can update integrations for their projects"
    ON public.integrations
    FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = integrations.project_id
            AND projects.user_id = auth.uid()
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = integrations.project_id
            AND projects.user_id = auth.uid()
        )
    );

-- Users can only delete integrations for projects they own
CREATE POLICY "Users can delete integrations for their projects"
    ON public.integrations
    FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = integrations.project_id
            AND projects.user_id = auth.uid()
        )
    );

-- Create trigger to automatically update updated_at
DROP TRIGGER IF EXISTS update_integrations_updated_at ON public.integrations;
CREATE TRIGGER update_integrations_updated_at
    BEFORE UPDATE ON public.integrations
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();
