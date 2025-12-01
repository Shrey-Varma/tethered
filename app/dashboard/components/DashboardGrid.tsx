"use client";

import { useState, useEffect } from "react";
import { ProjectCard } from "./ProjectCard";

interface Project {
    id: string;
    name: string;
    updated_at: string;
    created_at: string;
}

export function DashboardGrid() {
    const [projects, setProjects] = useState<Project[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);

    useEffect(() => {
        fetchProjects();
    }, []);

    const fetchProjects = async () => {
        try {
            const response = await fetch("/api/projects");
            if (!response.ok) throw new Error("Failed to fetch projects");

            const data = await response.json();
            setProjects(data.projects || []);
        } catch (error) {
            console.error("Error fetching projects:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreateProject = async () => {
        const name = prompt("Enter project name:");
        if (!name || name.trim().length === 0) return;

        setIsCreating(true);
        try {
            const response = await fetch("/api/projects", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name: name.trim() }),
            });

            if (!response.ok) throw new Error("Failed to create project");

            const data = await response.json();
            setProjects([data.project, ...projects]);
        } catch (error) {
            console.error("Error creating project:", error);
            alert("Failed to create project. Please try again.");
        } finally {
            setIsCreating(false);
        }
    };

    const handleDeleteProject = (id: string) => {
        setProjects(projects.filter(p => p.id !== id));
    };

    if (isLoading) {
        return (
            <main className="container mx-auto px-6 py-12">
                <div className="max-w-7xl mx-auto">
                    <div className="flex items-center justify-center py-20">
                        <div className="text-center">
                            <div className="w-12 h-12 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mx-auto mb-4" />
                            <p className="text-zinc-400">Loading projects...</p>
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
                            {projects.length === 0
                                ? "Create your first whiteboard to get started"
                                : `${projects.length} ${projects.length === 1 ? "project" : "projects"}`}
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
                                New Project
                            </>
                        )}
                    </button>
                </div>

                {/* Projects Grid */}
                {projects.length === 0 ? (
                    <div className="text-center py-20">
                        <div className="w-24 h-24 bg-zinc-900/50 rounded-full flex items-center justify-center mx-auto mb-6 border border-white/10">
                            <svg className="w-12 h-12 text-zinc-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                        </div>
                        <h2 className="text-2xl font-bold mb-2 text-zinc-300">No projects yet</h2>
                        <p className="text-zinc-500 mb-6">Create your first whiteboard to start collaborating</p>
                        <button
                            onClick={handleCreateProject}
                            disabled={isCreating}
                            className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-xl font-medium transition-colors disabled:opacity-50 inline-flex items-center gap-2"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                            Create Your First Project
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {projects.map((project) => (
                            <ProjectCard
                                key={project.id}
                                id={project.id}
                                name={project.name}
                                updatedAt={project.updated_at}
                                onDelete={handleDeleteProject}
                            />
                        ))}
                    </div>
                )}
            </div>
        </main>
    );
}
