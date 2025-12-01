import { CryptoWidget } from "../whiteboard/[id]/components/widgets/CryptoWidget";
import "../whiteboard/[id]/components/widgets/widgets.css";

export default function WidgetTestPage() {
    return (
        <div style={{
            minHeight: '100vh',
            background: '#000',
            padding: '40px',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            alignItems: 'center'
        }}>
            <h1 style={{ color: 'white', marginBottom: '20px' }}>
                Crypto Widget Test Page
            </h1>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: '20px',
                width: '100%',
                maxWidth: '1200px'
            }}>
                <CryptoWidget symbol="bitcoin" refreshInterval={30} />
                <CryptoWidget symbol="ethereum" refreshInterval={30} />
                <CryptoWidget symbol="solana" refreshInterval={30} />
            </div>

            <div style={{ color: '#9ca3af', marginTop: '40px', textAlign: 'center' }}>
                <p>These widgets auto-refresh every 30 seconds</p>
                <p style={{ marginTop: '10px', fontSize: '14px' }}>
                    Navigate to <a href="/dashboard" style={{ color: '#3b82f6' }}>/dashboard</a> to return
                </p>
            </div>
        </div>
    );
}
