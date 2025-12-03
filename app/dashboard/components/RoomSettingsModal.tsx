"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { getWorkerUrl } from "@/utils/worker";

interface Member {
    user_id: string;
    role: string;
    added_at: string;
    email?: string;
}

interface RoomData {
    id: string;
    name: string;
    visibility: string;
    owner_id: string;
    created_at: string;
}

interface RoomSettingsModalProps {
    roomId: string;
    isOpen: boolean;
    onClose: () => void;
    onUpdate: (updates: { name?: string; deleted?: boolean }) => void;
}

type Tab = "general" | "members" | "danger";

export function RoomSettingsModal({ roomId, isOpen, onClose, onUpdate }: RoomSettingsModalProps) {
    const [activeTab, setActiveTab] = useState<Tab>("general");
    const [room, setRoom] = useState<RoomData | null>(null);
    const [members, setMembers] = useState<Member[]>([]);
    const [currentUserRole, setCurrentUserRole] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Form state
    const [name, setName] = useState("");
    const [visibility, setVisibility] = useState("private");
    const [newMemberEmail, setNewMemberEmail] = useState("");
    const [newMemberRole, setNewMemberRole] = useState("editor");
    const [deleteConfirm, setDeleteConfirm] = useState("");

    const supabase = createClient();

    useEffect(() => {
        if (isOpen) {
            fetchRoomDetails();
        }
    }, [isOpen, roomId]);

    const getAuthHeaders = async () => {
        const { data: { session } } = await supabase.auth.getSession();
        return {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${session?.access_token}`,
        };
    };

    const fetchRoomDetails = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const headers = await getAuthHeaders();
            const response = await fetch(`${getWorkerUrl()}/api/rooms/${roomId}`, { headers });

            if (!response.ok) {
                throw new Error("Failed to fetch room details");
            }

            const data = await response.json();
            setRoom(data.room);
            setMembers(data.members || []);
            setCurrentUserRole(data.currentUserRole);
            setName(data.room.name);
            setVisibility(data.room.visibility);
        } catch (err) {
            setError(err instanceof Error ? err.message : "An error occurred");
        } finally {
            setIsLoading(false);
        }
    };

    const handleSaveGeneral = async () => {
        setIsSaving(true);
        setError(null);
        try {
            const headers = await getAuthHeaders();
            const response = await fetch(`${getWorkerUrl()}/api/rooms/${roomId}`, {
                method: "PUT",
                headers,
                body: JSON.stringify({ name, visibility }),
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || "Failed to update room");
            }

            onUpdate({ name });
            setRoom(prev => prev ? { ...prev, name, visibility } : null);
        } catch (err) {
            setError(err instanceof Error ? err.message : "An error occurred");
        } finally {
            setIsSaving(false);
        }
    };

    const handleAddMember = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMemberEmail.trim()) return;

        setIsSaving(true);
        setError(null);
        try {
            const headers = await getAuthHeaders();
            const response = await fetch(`${getWorkerUrl()}/api/rooms/${roomId}/members`, {
                method: "POST",
                headers,
                body: JSON.stringify({ email: newMemberEmail, role: newMemberRole }),
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || "Failed to add member");
            }

            const data = await response.json();
            setMembers([...members, { user_id: data.userId, role: newMemberRole, added_at: new Date().toISOString(), email: newMemberEmail }]);
            setNewMemberEmail("");
        } catch (err) {
            setError(err instanceof Error ? err.message : "An error occurred");
        } finally {
            setIsSaving(false);
        }
    };

    const handleUpdateRole = async (userId: string, newRole: string) => {
        setError(null);
        try {
            const headers = await getAuthHeaders();
            const response = await fetch(`${getWorkerUrl()}/api/rooms/${roomId}/members/${userId}`, {
                method: "PUT",
                headers,
                body: JSON.stringify({ role: newRole }),
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || "Failed to update role");
            }

            setMembers(members.map(m => m.user_id === userId ? { ...m, role: newRole } : m));
        } catch (err) {
            setError(err instanceof Error ? err.message : "An error occurred");
        }
    };

    const handleRemoveMember = async (userId: string) => {
        if (!confirm("Are you sure you want to remove this member?")) return;

        setError(null);
        try {
            const headers = await getAuthHeaders();
            const response = await fetch(`${getWorkerUrl()}/api/rooms/${roomId}/members/${userId}`, {
                method: "DELETE",
                headers,
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || "Failed to remove member");
            }

            setMembers(members.filter(m => m.user_id !== userId));
        } catch (err) {
            setError(err instanceof Error ? err.message : "An error occurred");
        }
    };

    const handleDeleteRoom = async () => {
        if (deleteConfirm !== room?.name) {
            setError("Please type the room name to confirm deletion");
            return;
        }

        setIsSaving(true);
        setError(null);
        try {
            const headers = await getAuthHeaders();
            const response = await fetch(`${getWorkerUrl()}/api/rooms/${roomId}`, {
                method: "DELETE",
                headers,
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || "Failed to delete room");
            }

            onUpdate({ deleted: true });
            onClose();
        } catch (err) {
            setError(err instanceof Error ? err.message : "An error occurred");
        } finally {
            setIsSaving(false);
        }
    };

    if (!isOpen) return null;

    const isOwner = currentUserRole === "owner";

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

            {/* Modal */}
            <div className="relative bg-zinc-900 border border-white/10 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-2xl">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-white/10">
                    <h2 className="text-xl font-semibold">Room Settings</h2>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-white/10">
                    {[
                        { id: "general" as Tab, label: "General" },
                        { id: "members" as Tab, label: "Members" },
                        { id: "danger" as Tab, label: "Danger Zone" },
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`px-6 py-3 text-sm font-medium transition-colors ${
                                activeTab === tab.id
                                    ? "text-blue-400 border-b-2 border-blue-400"
                                    : "text-zinc-400 hover:text-white"
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Content */}
                <div className="p-6 overflow-y-auto max-h-[60vh]">
                    {isLoading ? (
                        <div className="flex items-center justify-center py-12">
                            <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
                        </div>
                    ) : (
                        <>
                            {error && (
                                <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
                                    {error}
                                </div>
                            )}

                            {/* General Tab */}
                            {activeTab === "general" && (
                                <div className="space-y-6">
                                    <div>
                                        <label className="block text-sm font-medium text-zinc-400 mb-2">
                                            Room Name
                                        </label>
                                        <input
                                            type="text"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            disabled={!isOwner}
                                            className="w-full px-4 py-3 bg-zinc-800 border border-white/10 rounded-lg focus:outline-none focus:border-blue-500 disabled:opacity-50"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-zinc-400 mb-2">
                                            Visibility
                                        </label>
                                        <select
                                            value={visibility}
                                            onChange={(e) => setVisibility(e.target.value)}
                                            disabled={!isOwner}
                                            className="w-full px-4 py-3 bg-zinc-800 border border-white/10 rounded-lg focus:outline-none focus:border-blue-500 disabled:opacity-50"
                                        >
                                            <option value="private">Private - Only members can access</option>
                                            <option value="public">Public - Anyone with the link can view</option>
                                        </select>
                                    </div>

                                    {isOwner && (
                                        <button
                                            onClick={handleSaveGeneral}
                                            disabled={isSaving}
                                            className="px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
                                        >
                                            {isSaving ? "Saving..." : "Save Changes"}
                                        </button>
                                    )}
                                </div>
                            )}

                            {/* Members Tab */}
                            {activeTab === "members" && (
                                <div className="space-y-6">
                                    {/* Add Member Form */}
                                    {isOwner && (
                                        <form onSubmit={handleAddMember} className="flex gap-3">
                                            <input
                                                type="email"
                                                value={newMemberEmail}
                                                onChange={(e) => setNewMemberEmail(e.target.value)}
                                                placeholder="Email address"
                                                className="flex-1 px-4 py-2 bg-zinc-800 border border-white/10 rounded-lg focus:outline-none focus:border-blue-500"
                                            />
                                            <select
                                                value={newMemberRole}
                                                onChange={(e) => setNewMemberRole(e.target.value)}
                                                className="px-4 py-2 bg-zinc-800 border border-white/10 rounded-lg focus:outline-none focus:border-blue-500"
                                            >
                                                <option value="editor">Editor</option>
                                                <option value="viewer">Viewer</option>
                                            </select>
                                            <button
                                                type="submit"
                                                disabled={isSaving || !newMemberEmail.trim()}
                                                className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
                                            >
                                                Add
                                            </button>
                                        </form>
                                    )}

                                    {/* Members List */}
                                    <div className="space-y-2">
                                        {members.map((member) => (
                                            <div
                                                key={member.user_id}
                                                className="flex items-center justify-between p-4 bg-zinc-800/50 border border-white/5 rounded-lg"
                                            >
                                                <div>
                                                    <div className="font-medium">
                                                        {member.email || member.user_id.slice(0, 8) + "..."}
                                                    </div>
                                                    <div className="text-sm text-zinc-500">
                                                        {member.role === "owner" ? "Owner" : member.role.charAt(0).toUpperCase() + member.role.slice(1)}
                                                    </div>
                                                </div>

                                                {isOwner && member.role !== "owner" && (
                                                    <div className="flex items-center gap-2">
                                                        <select
                                                            value={member.role}
                                                            onChange={(e) => handleUpdateRole(member.user_id, e.target.value)}
                                                            className="px-3 py-1 bg-zinc-700 border border-white/10 rounded text-sm focus:outline-none"
                                                        >
                                                            <option value="editor">Editor</option>
                                                            <option value="viewer">Viewer</option>
                                                        </select>
                                                        <button
                                                            onClick={() => handleRemoveMember(member.user_id)}
                                                            className="p-2 hover:bg-red-500/10 rounded text-zinc-400 hover:text-red-400 transition-colors"
                                                        >
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                            </svg>
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        ))}

                                        {members.length === 0 && (
                                            <p className="text-center text-zinc-500 py-8">No members yet</p>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Danger Zone Tab */}
                            {activeTab === "danger" && (
                                <div className="space-y-6">
                                    {isOwner ? (
                                        <div className="p-6 border border-red-500/30 rounded-lg bg-red-500/5">
                                            <h3 className="text-lg font-semibold text-red-400 mb-2">Delete Room</h3>
                                            <p className="text-zinc-400 text-sm mb-4">
                                                This action cannot be undone. This will permanently delete the room,
                                                all its contents, and remove all members.
                                            </p>
                                            <div className="mb-4">
                                                <label className="block text-sm text-zinc-400 mb-2">
                                                    Type <span className="font-mono text-red-400">{room?.name}</span> to confirm:
                                                </label>
                                                <input
                                                    type="text"
                                                    value={deleteConfirm}
                                                    onChange={(e) => setDeleteConfirm(e.target.value)}
                                                    className="w-full px-4 py-2 bg-zinc-800 border border-red-500/30 rounded-lg focus:outline-none focus:border-red-500"
                                                />
                                            </div>
                                            <button
                                                onClick={handleDeleteRoom}
                                                disabled={isSaving || deleteConfirm !== room?.name}
                                                className="px-6 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                {isSaving ? "Deleting..." : "Delete Room"}
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="text-center py-8 text-zinc-500">
                                            Only the room owner can delete this room.
                                        </div>
                                    )}
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
