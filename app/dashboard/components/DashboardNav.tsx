import Link from "next/link";
import { Logo } from "../../components/Icons";
import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";

interface DashboardNavProps {
    userEmail: string | undefined;
}

export function DashboardNav({ userEmail }: DashboardNavProps) {
    const signOut = async () => {
        "use server";
        const supabase = await createClient();
        await supabase.auth.signOut();
        redirect("/login");
    };

    return (
        <nav className="border-b border-white/10 bg-black/50 backdrop-blur-xl">
            <div className="container mx-auto px-6 h-16 flex items-center justify-between">
                <Link href="/dashboard" className="flex items-center gap-2 font-bold text-xl tracking-tight hover:opacity-80 transition-opacity">
                    <Logo className="w-6 h-6 text-blue-500" />
                    <span>Tethered</span>
                </Link>
                <div className="flex items-center gap-4">
                    <span className="text-sm text-zinc-400">{userEmail}</span>
                    <form action={signOut}>
                        <button className="text-sm font-medium text-zinc-400 hover:text-white transition-colors cursor-pointer">
                            Sign Out
                        </button>
                    </form>
                </div>
            </div>
        </nav>
    );
}
