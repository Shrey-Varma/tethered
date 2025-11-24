import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { DashboardNav } from './components/DashboardNav'
import { DashboardGrid } from './components/DashboardGrid'

export default async function DashboardPage() {
    const supabase = await createClient()

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        return redirect('/login')
    }

    return (
        <div className="min-h-screen bg-black text-white">
            <DashboardNav userEmail={user.email} />
            <DashboardGrid />
        </div>
    )
}
