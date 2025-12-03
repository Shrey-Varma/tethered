"use client";

import { useState, useEffect } from "react";
import { ProjectCard } from "./ProjectCard";
import { createClient } from "@/utils/supabase/client";
import { getWorkerUrl } from "@/utils/worker";

interface Room {
    roomId: string;
    id: string;
    name: string;
    visibility: string;
    created_at: string;
    role: string;
}

export function DashboardGrid() {
    const [rooms, setRooms] = useState<Room[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);
    const supabase = createClient();

    useEffect(() => {
        fetchRooms();
    }, []);

    const fetchRooms = async () => {
        try {
            // Get auth token
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) {
                setIsLoading(false);
                return;
            }

            const workerUrl = getWorkerUrl();
            const response = await fetch(`${workerUrl}/api/user/rooms`, {
                headers: {
                    'Authorization': `Bearer ${session.access_token}`
                }
            });

            if (!response.ok) throw new Error("Failed to fetch rooms");

            const data = await response.json() as { rooms: Room[] };
            setRooms(data.rooms || []);
        } catch (error) {
            console.error("Error fetching rooms:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreateProject = async () => {
        const name = prompt("Enter whiteboard name:");
        if (!name || name.trim().length === 0) return;

        setIsCreating(true);
        try {
            // Get auth token
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) {
                alert("You must be logged in to create a whiteboard");
                return;
            }

            const workerUrl = getWorkerUrl();
            const response = await fetch(`${workerUrl}/api/rooms`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${session.access_token}`
                },
                body: JSON.stringify({
                    name: name.trim(),
                    visibility: "private"
                }),
            });

            if (!response.ok) {
                const errorData = await response.text();
                console.error("Worker error:", response.status, errorData);
                throw new Error(`Failed to create whiteboard: ${response.status} - ${errorData}`);
            }

            const data = await response.json() as { roomId: string; name: string };
            // Add the new room to the list with the current user as owner
            const newRoom: Room = {
                roomId: data.roomId,
                id: data.roomId,
                name: data.name,
                visibility: "private",
                created_at: new Date().toISOString(),
                role: "owner"
            };
            setRooms([newRoom, ...rooms]);
        } catch (error) {
            console.error("Error creating whiteboard:", error);
            alert("Failed to create whiteboard. Please try again.");
        } finally {
            setIsCreating(false);
        }
    };

    const handleDeleteProject = (id: string) => {
        setRooms(rooms.filter(r => r.roomId !== id));
    };

    const handleUpdateProject = (id: string, updates: { name?: string }) => {
        setRooms(rooms.map(r => r.roomId === id ? { ...r, ...updates } : r));
    };

    if (isLoading) {
        return (
            <main className="container mx-auto px-6 py-12">
                <div className="max-w-7xl mx-auto">
                    <div className="flex items-center justify-center py-20">
                        <div className="text-center">
                            <div className="w-12 h-12 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mx-auto mb-4" />
                            <p className="text-zinc-400">Loading whiteboards...</p>
                        </div>
                    </div>
                </div>
            </main>
        );
    }

    return (
        <main className="container mx-auto px-6 py-12">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold mb-2">Your Whiteboards</h1>
                        <p className="text-zinc-400">
                            {rooms.length === 0
                                ? "Create your first whiteboard to get started"
                                : `${rooms.length} ${rooms.length === 1 ? "whiteboard" : "whiteboards"}`}
                        </p>
                    </div>
                    <button
                        onClick={handleCreateProject}
                        disabled={isCreating}
                        className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-xl font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                        {isCreating ? (
                            <>
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                Creating...
                            </>
                        ) : (
                            <>
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                </svg>
                                New Whiteboard
                            </>
                        )}
                    </button>
                </div>

                {/* Rooms Grid */}
                {rooms.length === 0 ? (
                    <div className="text-center py-20">
                        <div className="w-24 h-24 bg-zinc-900/50 rounded-full flex items-center justify-center mx-auto mb-6 border border-white/10">
                            <svg className="w-12 h-12 text-zinc-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                        </div>
                        <h2 className="text-2xl font-bold mb-2 text-zinc-300">No whiteboards yet</h2>
                        <p className="text-zinc-500 mb-6">Create your first whiteboard to start collaborating</p>
                        <button
                            onClick={handleCreateProject}
                            disabled={isCreating}
                            className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-xl font-medium transition-colors disabled:opacity-50 inline-flex items-center gap-2"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                            Create Your First Whiteboard
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {rooms.map((room) => (
                            <ProjectCard
                                key={room.roomId}
                                id={room.roomId}
                                name={room.name}
                                updatedAt={room.created_at}
                                role={room.role}
                                onDelete={handleDeleteProject}
                                onUpdate={handleUpdateProject}
                            />
                        ))}
                    </div>
                )}
            </div>
        </main>
    );
}
