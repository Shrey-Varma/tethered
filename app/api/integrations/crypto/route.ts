import { NextResponse } from "next/server";

// CoinGecko API - Free tier, no API key required
const COINGECKO_API = "https://api.coingecko.com/api/v3";

// Cache to avoid hitting rate limits
const cache = new Map<string, { data: any; timestamp: number }>();
const CACHE_DURATION = 30000; // 30 seconds

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const symbol = searchParams.get("symbol");

        if (!symbol) {
            return NextResponse.json(
                { error: "Symbol parameter is required" },
                { status: 400 }
            );
        }

        // Check cache first
        const cacheKey = symbol.toLowerCase();
        const cached = cache.get(cacheKey);

        if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
            return NextResponse.json(cached.data);
        }

        // Fetch from CoinGecko
        const response = await fetch(
            `${COINGECKO_API}/simple/price?ids=${symbol}&vs_currencies=usd&include_24hr_change=true&include_24hr_vol=true&include_market_cap=true`,
            {
                headers: {
                    "Accept": "application/json",
                },
            }
        );

        if (!response.ok) {
            throw new Error(`CoinGecko API error: ${response.statusText}`);
        }

        const rawData = await response.json();

        // Check if symbol exists
        if (!rawData[symbol]) {
            return NextResponse.json(
                { error: `Cryptocurrency '${symbol}' not found` },
                { status: 404 }
            );
        }

        const coinData = rawData[symbol];

        // Format response
        const formattedData = {
            symbol: symbol,
            name: symbol.charAt(0).toUpperCase() + symbol.slice(1), // Capitalize first letter
            price: coinData.usd || 0,
            change_24h: coinData.usd_24h_change || 0,
            change_24h_value: coinData.usd * (coinData.usd_24h_change / 100) || 0,
            market_cap: coinData.usd_market_cap || 0,
            volume_24h: coinData.usd_24h_vol || 0,
            last_updated: new Date().toISOString(),
        };

        // Update cache
        cache.set(cacheKey, {
            data: formattedData,
            timestamp: Date.now(),
        });

        return NextResponse.json(formattedData);
    } catch (error) {
        console.error("Error fetching crypto data:", error);
        return NextResponse.json(
            { error: "Failed to fetch cryptocurrency data" },
            { status: 500 }
        );
    }
}

// GET /api/integrations/crypto/list - Get list of popular cryptocurrencies
export async function POST(request: Request) {
    try {
        // Return popular cryptocurrencies for the selector
        const popularCoins = [
            { id: "bitcoin", name: "Bitcoin", symbol: "BTC" },
            { id: "ethereum", name: "Ethereum", symbol: "ETH" },
            { id: "binancecoin", name: "BNB", symbol: "BNB" },
            { id: "solana", name: "Solana", symbol: "SOL" },
            { id: "ripple", name: "XRP", symbol: "XRP" },
            { id: "cardano", name: "Cardano", symbol: "ADA" },
            { id: "dogecoin", name: "Dogecoin", symbol: "DOGE" },
            { id: "polkadot", name: "Polkadot", symbol: "DOT" },
            { id: "matic-network", name: "Polygon", symbol: "MATIC" },
            { id: "avalanche-2", name: "Avalanche", symbol: "AVAX" },
        ];

        return NextResponse.json({ coins: popularCoins });
    } catch (error) {
        console.error("Error fetching crypto list:", error);
        return NextResponse.json(
            { error: "Failed to fetch cryptocurrency list" },
            { status: 500 }
        );
    }
}
