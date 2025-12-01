"use client";

import { useEffect, useState } from "react";
import type { CryptoData } from "@/app/types/integrations";

interface CryptoWidgetProps {
    symbol: string;
    refreshInterval?: number; // in seconds
    onData?: (data: CryptoData) => void;
}

export function CryptoWidget({ symbol, refreshInterval = 30, onData }: CryptoWidgetProps) {
    const [data, setData] = useState<CryptoData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isFrozen, setIsFrozen] = useState(false);

    const fetchData = async () => {
        try {
            setError(null);
            const response = await fetch(`/api/integrations/crypto?symbol=${symbol}`);

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || "Failed to fetch data");
            }

            const cryptoData: CryptoData = await response.json();
            setData(cryptoData);
            onData?.(cryptoData);
        } catch (err) {
            console.error("Error fetching crypto data:", err);
            setError(err instanceof Error ? err.message : "Failed to fetch data");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();

        // Only set up auto-refresh if not frozen
        if (!isFrozen) {
            const interval = setInterval(fetchData, refreshInterval * 1000);
            return () => clearInterval(interval);
        }
    }, [symbol, refreshInterval, isFrozen]);

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 2,
            maximumFractionDigits: price < 1 ? 6 : 2,
        }).format(price);
    };

    const formatLargeNumber = (num: number) => {
        if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
        if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
        if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
        return `$${num.toFixed(0)}`;
    };

    if (loading) {
        return (
            <div className="tethered-widget crypto-widget loading">
                <div className="widget-header">
                    <div className="widget-icon crypto-icon">₿</div>
                    <div className="widget-title">Loading...</div>
                </div>
                <div className="widget-body">
                    <div className="loading-spinner" />
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="tethered-widget crypto-widget error">
                <div className="widget-header">
                    <div className="widget-icon error-icon">⚠</div>
                    <div className="widget-title">Error</div>
                </div>
                <div className="widget-body">
                    <p className="error-message">{error}</p>
                </div>
            </div>
        );
    }

    if (!data) return null;

    const isPositive = data.change_24h >= 0;

    return (
        <div className="tethered-widget crypto-widget">
            {/* Tethered Brand Accent */}
            <div className="widget-brand-accent" />

            {/* Header */}
            <div className="widget-header">
                <div className="widget-icon crypto-icon">₿</div>
                <div className="widget-title-group">
                    <div className="widget-title">{data.name}</div>
                    <div className="widget-subtitle">{data.symbol.toUpperCase()}</div>
                </div>
            </div>

            {/* Main Price */}
            <div className="widget-body">
                <div className="crypto-price-main">
                    {formatPrice(data.price)}
                </div>

                {/* 24h Change */}
                <div className={`crypto-change ${isPositive ? 'positive' : 'negative'}`}>
                    <span className="change-icon">{isPositive ? '▲' : '▼'}</span>
                    <span className="change-percent">{Math.abs(data.change_24h).toFixed(2)}%</span>
                    <span className="change-value">({formatPrice(Math.abs(data.change_24h_value))})</span>
                </div>

                {/* Stats Grid */}
                <div className="crypto-stats">
                    <div className="stat-item">
                        <div className="stat-label">Market Cap</div>
                        <div className="stat-value">{formatLargeNumber(data.market_cap)}</div>
                    </div>
                    <div className="stat-item">
                        <div className="stat-label">24h Volume</div>
                        <div className="stat-value">{formatLargeNumber(data.volume_24h)}</div>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div className="widget-footer">
                <div className="widget-timestamp">
                    Updated {new Date(data.last_updated).toLocaleTimeString()}
                </div>
                <div className="widget-footer-actions">
                    <button
                        onClick={() => setIsFrozen(!isFrozen)}
                        className="widget-freeze-btn"
                        title={isFrozen ? "Resume auto-refresh" : "Pause auto-refresh"}
                    >
                        {isFrozen ? (
                            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M8 5v14l11-7z" />
                            </svg>
                        ) : (
                            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
                            </svg>
                        )}
                    </button>
                    <div className={`widget-badge ${isFrozen ? 'frozen' : ''}`}>
                        {isFrozen ? 'FROZEN' : 'LIVE'}
                    </div>
                </div>
            </div>
        </div>
    );
}
