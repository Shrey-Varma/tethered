"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import {
    Tldraw,
    Editor,
    TLStoreSnapshot,
    TLUiOverrides,
    DefaultMainMenu,
    TldrawUiMenuItem,
    useIsToolSelected,
    useTools
} from "tldraw";
import "tldraw/tldraw.css";
import "./widgets/widgets.css";
import "./widgets/overlay.css";
import { WidgetOverlay } from "./WidgetOverlay";
import { AddWidgetButton } from "./AddWidgetButton";
import { ClearWhiteboardButton } from "./ClearWhiteboardButton";
import type { Integration } from "@/app/types/integrations";

interface WhiteboardEditorProps {
    projectId: string;
    projectName: string;
    initialData: any;
}

export function WhiteboardEditor({ projectId, projectName, initialData }: WhiteboardEditorProps) {
    const [editor, setEditor] = useState<Editor | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [lastSaved, setLastSaved] = useState<Date | null>(null);
    const saveTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);
    const [integrations, setIntegrations] = useState<Integration[]>([]);

    // Fetch integrations
    const fetchIntegrations = useCallback(async () => {
        try {
            const response = await fetch(`/api/integrations?project_id=${projectId}`);
            if (response.ok) {
                const data = await response.json();
                setIntegrations(data.integrations || []);
            }
        } catch (error) {
            console.error('Error fetching integrations:', error);
        }
    }, [projectId]);

    // Load integrations on mount
    useEffect(() => {
        fetchIntegrations();
    }, [fetchIntegrations]);

    // Save to database
    const saveToDatabase = useCallback(async () => {
        if (!editor) return;

        setIsSaving(true);
        try {
            const snapshot = editor.store.getStoreSnapshot();
            const response = await fetch(`/api/projects/${projectId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ tldraw_data: snapshot }),
            });

            if (!response.ok) {
                throw new Error("Failed to save");
            }

            setLastSaved(new Date());
        } catch (error) {
            console.error("Error saving:", error);
        } finally {
            setIsSaving(false);
        }
    }, [projectId, editor]);

    // Clear whiteboard
    const handleClearWhiteboard = useCallback(async () => {
        if (!editor) return;

        try {
            // Clear all tldraw content
            editor.selectAll();
            editor.deleteShapes(editor.getSelectedShapeIds());

            // Delete all widgets from database
            const response = await fetch(`/api/integrations?project_id=${projectId}`);
            if (response.ok) {
                const data = await response.json();
                const integrations = data.integrations || [];

                // Delete each integration
                await Promise.all(
                    integrations.map((int: Integration) =>
                        fetch(`/api/integrations/${int.id}`, { method: 'DELETE' })
                    )
                );
            }

            // Refresh integrations to update UI
            await fetchIntegrations();

            // Save the cleared state
            await saveToDatabase();
        } catch (error) {
            console.error('Error clearing whiteboard:', error);
        }
    }, [editor, projectId, fetchIntegrations, saveToDatabase]);

    // Set up auto-save on changes
    useEffect(() => {
        if (!editor) return;

        const handleChange = () => {
            // Clear existing timeout
            if (saveTimeoutRef.current) {
                clearTimeout(saveTimeoutRef.current);
            }

            // Set new timeout to save after 2 seconds
            saveTimeoutRef.current = setTimeout(() => {
                saveToDatabase();
            }, 2000);
        };

        const unsubscribe = editor.store.listen(handleChange, {
            scope: 'document',
            source: 'user'
        });

        return () => {
            if (saveTimeoutRef.current) {
                clearTimeout(saveTimeoutRef.current);
            }
            unsubscribe();
        };
    }, [editor, saveToDatabase]);

    // Handle editor mount
    const handleMount = useCallback((mountedEditor: Editor) => {
        setEditor(mountedEditor);

        // Load initial data if available
        if (initialData && Object.keys(initialData).length > 0) {
            try {
                mountedEditor.store.put(Object.values(initialData.records || {}));
            } catch (error) {
                console.error("Error loading initial data:", error);
            }
        }
    }, [initialData]);

    const formatLastSaved = () => {
        if (!lastSaved) return "Not saved yet";

        const now = new Date();
        const diffMs = now.getTime() - lastSaved.getTime();
        const diffSecs = Math.floor(diffMs / 1000);

        if (diffSecs < 5) return "Saved just now";
        if (diffSecs < 60) return `Saved ${diffSecs}s ago`;

        const diffMins = Math.floor(diffSecs / 60);
        if (diffMins < 60) return `Saved ${diffMins}m ago`;

        return `Saved at ${lastSaved.toLocaleTimeString()}`;
    };

    // UI overrides to hide embed menu item
    const uiOverrides: TLUiOverrides = {
        actions(editor, actions) {
            // Remove the insert-embed action
            const { 'insert-embed': _, ...rest } = actions;
            return rest;
        },
    };

    return (
        <div className="fixed inset-0 flex flex-col bg-white">
            {/* Top Bar */}
            <div className="h-14 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between px-4 text-white z-[100]">
                <div className="flex items-center gap-4">
                    <a
                        href="/dashboard"
                        className="text-zinc-400 hover:text-white transition-colors flex items-center gap-2"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                        Back to Dashboard
                    </a>
                    <div className="h-6 w-px bg-zinc-700" />
                    <h1 className="text-lg font-semibold">{projectName}</h1>
                </div>

                <div className="flex items-center gap-3 text-sm">
                    <AddWidgetButton
                        projectId={projectId}
                        onWidgetAdded={fetchIntegrations}
                    />

                    <ClearWhiteboardButton onClear={handleClearWhiteboard} />

                    <div className="h-6 w-px bg-zinc-700" />

                    {isSaving ? (
                        <div className="flex items-center gap-2 text-blue-400">
                            <div className="w-3 h-3 border-2 border-blue-400/30 border-t-blue-400 rounded-full animate-spin" />
                            Saving...
                        </div>
                    ) : (
                        <div className="text-zinc-500">
                            {formatLastSaved()}
                        </div>
                    )}
                </div>
            </div>

            {/* Tldraw Canvas */}
            <div className="flex-1 relative">
                <Tldraw onMount={handleMount} overrides={uiOverrides} />
            </div>

            {/* Widget Overlay - Outside tldraw container */}
            <WidgetOverlay
                projectId={projectId}
                initialIntegrations={integrations}
            />
        </div>
    );
}
