"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RoomSettingsModal } from "./RoomSettingsModal";

interface ProjectCardProps {
    id: string;
    name: string;
    updatedAt: string;
    role: string;
    onDelete: (id: string) => void;
    onUpdate: (id: string, updates: { name?: string }) => void;
}

export function ProjectCard({ id, name, updatedAt, role, onDelete, onUpdate }: ProjectCardProps) {
    const router = useRouter();
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [displayName, setDisplayName] = useState(name);

    const handleOpen = () => {
        router.push(`/rooms/${id}`);
    };

    const handleSettingsClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsSettingsOpen(true);
    };

    const handleSettingsUpdate = (updates: { name?: string; deleted?: boolean }) => {
        if (updates.deleted) {
            onDelete(id);
        } else if (updates.name) {
            setDisplayName(updates.name);
            onUpdate(id, { name: updates.name });
        }
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return "Just now";
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;

        return date.toLocaleDateString();
    };

    return (
        <>
            <div
                onClick={handleOpen}
                className="group relative bg-zinc-900/50 border border-white/10 rounded-2xl p-6 hover:border-blue-500/50 transition-all duration-300 cursor-pointer hover:shadow-xl hover:shadow-blue-500/10"
            >
                {/* Gradient Accent */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                <div className="relative">
                    {/* Thumbnail Placeholder */}
                    <div className="w-full h-40 bg-zinc-800/50 rounded-lg mb-4 flex items-center justify-center border border-white/5 group-hover:border-blue-500/20 transition-colors">
                        <svg
                            className="w-12 h-12 text-zinc-600 group-hover:text-blue-500/50 transition-colors"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={1.5}
                                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                            />
                        </svg>
                    </div>

                    {/* Project Info */}
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                            <h3 className="text-lg font-semibold text-white truncate group-hover:text-blue-400 transition-colors">
                                {displayName}
                            </h3>
                            <div className="flex items-center gap-2 mt-1">
                                <p className="text-sm text-zinc-500">
                                    Updated {formatDate(updatedAt)}
                                </p>
                                {role !== "owner" && (
                                    <span className="text-xs px-2 py-0.5 bg-zinc-800 text-zinc-400 rounded">
                                        {role}
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Settings Button */}
                        <button
                            onClick={handleSettingsClick}
                            className="opacity-0 group-hover:opacity-100 transition-opacity p-2 hover:bg-white/10 rounded-lg text-zinc-400 hover:text-white"
                            title="Room settings"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                        </button>
                    </div>
                </div>
            </div>

            {/* Settings Modal */}
            <RoomSettingsModal
                roomId={id}
                isOpen={isSettingsOpen}
                onClose={() => setIsSettingsOpen(false)}
                onUpdate={handleSettingsUpdate}
            />
        </>
    );
}
