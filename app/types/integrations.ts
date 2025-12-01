// Integration types
export type IntegrationType = 'crypto' | 'weather' | 'github' | 'custom_api';

// Base integration interface
export interface Integration {
    id: string;
    project_id: string;
    type: IntegrationType;
    name: string;
    config: IntegrationConfig;
    refresh_interval: number; // in seconds, minimum 30
    position?: {
        x: number;
        y: number;
        width: number;
        height: number;
    };
    created_at: string;
    updated_at: string;
}

// Integration-specific configs
export type IntegrationConfig =
    | CryptoConfig
    | WeatherConfig
    | GitHubConfig
    | CustomAPIConfig;

export interface CryptoConfig {
    type: 'crypto';
    symbol: string; // e.g., 'bitcoin', 'ethereum'
    currency?: string; // e.g., 'usd', 'eur' (default: 'usd')
}

export interface WeatherConfig {
    type: 'weather';
    location: string;
    units?: 'metric' | 'imperial'; // celsius or fahrenheit
}

export interface GitHubConfig {
    type: 'github';
    owner: string;
    repo: string;
}

export interface CustomAPIConfig {
    type: 'custom_api';
    endpoint: string;
    method?: 'GET' | 'POST';
    headers?: Record<string, string>;
}

// API Response types
export interface CryptoData {
    symbol: string;
    name: string;
    price: number;
    change_24h: number; // percentage
    change_24h_value: number; // absolute value
    market_cap: number;
    volume_24h: number;
    last_updated: string;
}

export interface WeatherData {
    location: string;
    temperature: number;
    condition: string;
    humidity: number;
    wind_speed: number;
    last_updated: string;
}

export interface GitHubData {
    owner: string;
    repo: string;
    stars: number;
    forks: number;
    open_issues: number;
    last_commit: string;
    last_updated: string;
}

// Widget state for tldraw custom shape
export interface DataWidgetState {
    integration_id: string;
    data: CryptoData | WeatherData | GitHubData | null;
    loading: boolean;
    error: string | null;
    last_fetched: string | null;
}
