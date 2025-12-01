"use client";

import { useState } from "react";

interface AddWidgetButtonProps {
    projectId: string;
    onWidgetAdded: () => void;
}

export function AddWidgetButton({ projectId, onWidgetAdded }: AddWidgetButtonProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [isAdding, setIsAdding] = useState(false);
    const [selectedCoin, setSelectedCoin] = useState("bitcoin");

    const popularCoins = [
        { id: "bitcoin", name: "Bitcoin", symbol: "BTC" },
        { id: "ethereum", name: "Ethereum", symbol: "ETH" },
        { id: "solana", name: "Solana", symbol: "SOL" },
        { id: "binancecoin", name: "BNB", symbol: "BNB" },
        { id: "ripple", name: "XRP", symbol: "XRP" },
        { id: "cardano", name: "Cardano", symbol: "ADA" },
    ];

    const handleAddWidget = async () => {
        setIsAdding(true);
        try {
            const response = await fetch('/api/integrations', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    project_id: projectId,
                    type: 'crypto',
                    name: `${selectedCoin} Price`,
                    config: {
                        type: 'crypto',
                        symbol: selectedCoin,
                    },
                    refresh_interval: 30,
                    position: {
                        x: 100,
                        y: 100,
                        width: 300,
                        height: 250,
                    },
                }),
            });

            if (!response.ok) {
                throw new Error('Failed to add widget');
            }

            setIsOpen(false);
            onWidgetAdded();
        } catch (error) {
            console.error('Error adding widget:', error);
            alert('Failed to add widget. Please try again.');
        } finally {
            setIsAdding(false);
        }
    };

    return (
        <>
            <button
                onClick={() => setIsOpen(true)}
                className="add-widget-btn"
                title="Add Data Widget"
            >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add Widget
            </button>

            {isOpen && (
                <div className="widget-modal-overlay" onClick={() => setIsOpen(false)}>
                    <div className="widget-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Add Crypto Widget</h2>
                            <button onClick={() => setIsOpen(false)} className="modal-close">×</button>
                        </div>

                        <div className="modal-body">
                            <label className="modal-label">
                                Select Cryptocurrency
                            </label>
                            <select
                                value={selectedCoin}
                                onChange={(e) => setSelectedCoin(e.target.value)}
                                className="modal-select"
                            >
                                {popularCoins.map(coin => (
                                    <option key={coin.id} value={coin.id}>
                                        {coin.name} ({coin.symbol})
                                    </option>
                                ))}
                            </select>

                            <div className="modal-info">
                                Widget will auto-refresh every 30 seconds
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button
                                onClick={() => setIsOpen(false)}
                                className="modal-btn modal-btn-secondary"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleAddWidget}
                                disabled={isAdding}
                                className="modal-btn modal-btn-primary"
                            >
                                {isAdding ? 'Adding...' : 'Add to Canvas'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
