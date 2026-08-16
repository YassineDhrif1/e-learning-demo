'use client';

interface PageLoaderProps {
  /** text shown below the spinner, optional */
  message?: string;
  /** fill the whole viewport (default: false = fill parent) */
  fullScreen?: boolean;
  /** min-height when not fullScreen (default 320px) */
  minHeight?: number | string;
}

export default function PageLoader({
  message,
  fullScreen = false,
  minHeight = 320,
}: PageLoaderProps) {
  const containerStyle: React.CSSProperties = fullScreen
    ? {
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(15, 23, 42, 0.7)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        gap: 16,
      }
    : {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: typeof minHeight === 'number' ? `${minHeight}px` : minHeight,
        width: '100%',
        gap: 16,
      };

  return (
    <div style={containerStyle} aria-label="loading" role="status">
      {/* Triple-ring spinner */}
      <div style={{ position: 'relative', width: 72, height: 72 }}>
        {/* Outer ring */}
        <div style={{
          position: 'absolute',
          inset: 0,
          borderRadius: '50%',
          border: '3px solid transparent',
          borderTop: '3px solid #38bdf8',
          animation: 'page-loader-spin 0.9s linear infinite',
        }} />
        {/* Middle ring */}
        <div style={{
          position: 'absolute',
          inset: 10,
          borderRadius: '50%',
          border: '3px solid transparent',
          borderTop: '3px solid #818cf8',
          animation: 'page-loader-spin 0.7s linear infinite reverse',
        }} />
        {/* Inner dot */}
        <div style={{
          position: 'absolute',
          inset: 24,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #38bdf8, #818cf8)',
          animation: 'page-loader-pulse 1.4s ease-in-out infinite',
        }} />
      </div>

      {/* Shimmer bar */}
      <div style={{
        width: 120,
        height: 4,
        borderRadius: 4,
        overflow: 'hidden',
        background: fullScreen ? 'rgba(255,255,255,0.12)' : '#e2e8f0',
      }}>
        <div style={{
          height: '100%',
          width: '40%',
          background: 'linear-gradient(90deg, #38bdf8, #818cf8, #e879f9)',
          borderRadius: 4,
          animation: 'page-loader-slide 1.3s ease-in-out infinite',
        }} />
      </div>

      {message && (
        <p style={{
          margin: 0,
          fontSize: '0.875rem',
          color: fullScreen ? 'rgba(255,255,255,0.75)' : '#64748b',
          fontWeight: 500,
          letterSpacing: '0.01em',
        }}>
          {message}
        </p>
      )}

      <style>{`
        @keyframes page-loader-spin {
          to { transform: rotate(360deg); }
        }
        @keyframes page-loader-pulse {
          0%, 100% { transform: scale(1); opacity: 0.8; }
          50% { transform: scale(1.2); opacity: 1; }
        }
        @keyframes page-loader-slide {
          0%   { transform: translateX(-100%); }
          50%  { transform: translateX(150%); }
          100% { transform: translateX(150%); }
        }
      `}</style>
    </div>
  );
}
