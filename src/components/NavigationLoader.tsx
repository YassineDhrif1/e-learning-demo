'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

export default function NavigationLoader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [show, setShow] = useState(false);
  const prevPath = useRef<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const current = pathname + searchParams.toString();

    if (prevPath.current === null) {
      prevPath.current = current;
      return;
    }

    if (prevPath.current !== current) {
      prevPath.current = current;

      // Show loader
      if (timer.current) clearTimeout(timer.current);
      if (hideTimer.current) clearTimeout(hideTimer.current);
      setShow(true);

      // Auto-hide after 900ms (page has almost certainly rendered)
      hideTimer.current = setTimeout(() => setShow(false), 900);
    }
  }, [pathname, searchParams]);

  // Also hide immediately if user clicks/taps (page already loaded)
  useEffect(() => {
    if (!show) return;
    const abort = () => {
      if (hideTimer.current) clearTimeout(hideTimer.current);
      hideTimer.current = setTimeout(() => setShow(false), 400);
    };
    window.addEventListener('click', abort, { once: true });
    return () => window.removeEventListener('click', abort);
  }, [show]);

  if (!show) return null;

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 999999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(15, 23, 42, 0.55)',
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)',
        animation: 'nav-loader-fadein 0.18s ease',
      }}
    >
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '16px',
      }}>
        {/* Spinner ring */}
        <div style={{
          width: 64,
          height: 64,
          borderRadius: '50%',
          border: '4px solid rgba(255,255,255,0.15)',
          borderTop: '4px solid #38bdf8',
          borderRight: '4px solid #818cf8',
          animation: 'nav-loader-spin 0.8s linear infinite',
        }} />

        {/* Bouncing dots */}
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: i === 0 ? '#38bdf8' : i === 1 ? '#818cf8' : '#e879f9',
                animation: `nav-loader-bounce 0.7s ease-in-out ${i * 0.15}s infinite alternate`,
              }}
            />
          ))}
        </div>
      </div>

      <style>{`
        @keyframes nav-loader-fadein {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @keyframes nav-loader-spin {
          to { transform: rotate(360deg); }
        }
        @keyframes nav-loader-bounce {
          from { transform: translateY(0); opacity: 0.6; }
          to   { transform: translateY(-8px); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
