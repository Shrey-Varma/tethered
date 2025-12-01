"use client";

import { useState } from "react";

interface ClearWhiteboardButtonProps {
    onClear: () => void;
}

export function ClearWhiteboardButton({ onClear }: ClearWhiteboardButtonProps) {
    const [showConfirm, setShowConfirm] = useState(false);

    const handleClear = () => {
        onClear();
        setShowConfirm(false);
    };

    return (
        <>
            <button
                onClick={() => setShowConfirm(true)}
                className="clear-whiteboard-btn"
                title="Clear Whiteboard"
            >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Clear
            </button>

            {showConfirm && (
                <div className="widget-modal-overlay" onClick={() => setShowConfirm(false)}>
                    <div className="widget-modal confirm-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <div className="warning-icon">⚠️</div>
                            <h2>Clear Whiteboard?</h2>
                        </div>

                        <div className="modal-body">
                            <p className="confirm-text">
                                This will permanently delete <strong>all content</strong> on this whiteboard, including:
                            </p>
                            <ul className="confirm-list">
                                <li>All drawings and shapes</li>
                                <li>All text and notes</li>
                                <li>All data widgets</li>
                            </ul>
                            <div className="confirm-warning">
                                ⚠️ This action cannot be undone!
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button
                                onClick={() => setShowConfirm(false)}
                                className="modal-btn modal-btn-secondary"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleClear}
                                className="modal-btn modal-btn-danger"
                            >
                                Yes, Clear Everything
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
