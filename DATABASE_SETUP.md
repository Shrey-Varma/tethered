# Database Migration Instructions

To set up the projects table in your Supabase database, you need to run the SQL migration.

## Option 1: Supabase Dashboard (Recommended)

1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor** in the left sidebar
3. Click **New Query**
4. Copy the contents of `supabase/migrations/create_projects_table.sql`
5. Paste into the SQL editor
6. Click **Run** to execute the migration

## Option 2: Supabase CLI

If you have the Supabase CLI installed:

```bash
supabase db push
```

## Verification

After running the migration, verify the table was created:

1. Go to **Table Editor** in Supabase dashboard
2. You should see a `projects` table with columns:
   - id (uuid)
   - user_id (uuid)
   - name (text)
   - tldraw_data (jsonb)
   - created_at (timestamptz)
   - updated_at (timestamptz)

3. Check that RLS policies are enabled by going to **Authentication** > **Policies**

## Next Steps

Once the migration is complete, you can:
1. Restart your dev server if needed
2. Navigate to `/dashboard`
3. Click "New Project" to create your first whiteboard
4. Start drawing and watch auto-save in action!
