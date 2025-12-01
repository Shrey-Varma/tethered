"use client";

import { useState, useEffect } from "react";
import { CryptoWidget } from "./widgets/CryptoWidget";
import type { Integration } from "@/app/types/integrations";

interface WidgetOverlayProps {
    projectId: string;
    initialIntegrations?: Integration[];
}

interface WidgetPosition {
    id: string;
    x: number;
    y: number;
    symbol: string;
}

export function WidgetOverlay({ projectId, initialIntegrations = [] }: WidgetOverlayProps) {
    const [widgets, setWidgets] = useState<WidgetPosition[]>([]);

    // Update widgets when integrations change
    useEffect(() => {
        const newWidgets = initialIntegrations
            .filter(int => int.type === 'crypto')
            .map(int => ({
                id: int.id,
                x: int.position?.x || 100,
                y: int.position?.y || 100,
                symbol: (int.config as any).symbol,
            }));
        setWidgets(newWidgets);
    }, [initialIntegrations]);

    const [dragging, setDragging] = useState<string | null>(null);
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

    const handleMouseDown = (e: React.MouseEvent, widgetId: string) => {
        const widget = widgets.find(w => w.id === widgetId);
        if (!widget) return;

        setDragging(widgetId);
        setDragOffset({
            x: e.clientX - widget.x,
            y: e.clientY - widget.y,
        });
    };

    // Use document-level events for smooth dragging
    useEffect(() => {
        if (!dragging) return;

        const handleMouseMove = (e: MouseEvent) => {
            const newX = e.clientX - dragOffset.x;
            const newY = e.clientY - dragOffset.y;

            setWidgets(prev =>
                prev.map(w =>
                    w.id === dragging
                        ? { ...w, x: newX, y: newY }
                        : w
                )
            );
        };

        const handleMouseUp = async () => {
            const widget = widgets.find(w => w.id === dragging);
            if (widget) {
                // Save position to database
                try {
                    await fetch(`/api/integrations/${widget.id}`, {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            position: { x: widget.x, y: widget.y },
                        }),
                    });
                } catch (error) {
                    console.error('Failed to save widget position:', error);
                }
            }

            setDragging(null);
        };

        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);

        return () => {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };
    }, [dragging, dragOffset, widgets]);

    const handleRemoveWidget = async (widgetId: string) => {
        try {
            await fetch(`/api/integrations/${widgetId}`, {
                method: 'DELETE',
            });
            setWidgets(prev => prev.filter(w => w.id !== widgetId));
        } catch (error) {
            console.error('Failed to remove widget:', error);
        }
    };

    return (
        <div className="widget-overlay">
            {widgets.map(widget => (
                <div
                    key={widget.id}
                    className={`widget-container ${dragging === widget.id ? 'dragging' : ''}`}
                    style={{
                        position: 'absolute',
                        left: widget.x,
                        top: widget.y,
                        cursor: dragging === widget.id ? 'grabbing' : 'grab',
                        zIndex: dragging === widget.id ? 10 : 5,
                    }}
                >
                    <div
                        className="widget-drag-handle"
                        onMouseDown={(e) => handleMouseDown(e, widget.id)}
                    >
                        <div className="drag-dots">⋮⋮</div>
                    </div>

                    <CryptoWidget symbol={widget.symbol} refreshInterval={30} />

                    <button
                        className="widget-remove-btn"
                        onClick={() => handleRemoveWidget(widget.id)}
                        title="Remove widget"
                    >
                        ×
                    </button>
                </div>
            ))}
        </div>
    );
}
