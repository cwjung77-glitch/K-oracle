import { ImageResponse } from 'next/og';

export const runtime = 'edge';

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const rawTitle = searchParams.get('title') || 'K-Oracle: Korean Saju & K-Beauty Personal Color';
    const type = (searchParams.get('type') || 'saju').toLowerCase();
    const isBeauty = type === 'beauty';

    const title = rawTitle.length > 92 ? `${rawTitle.slice(0, 89)}...` : rawTitle;
    const badgeText = isBeauty ? 'K-BEAUTY PERSONAL COLOR' : 'KOREAN SAJU BLUEPRINT';
    const accentColor = isBeauty ? '#f472b6' : '#c084fc';
    const accentGlow = isBeauty ? 'rgba(236,72,153,0.32)' : 'rgba(139,92,246,0.35)';
    const borderTint = isBeauty ? 'rgba(244,114,182,0.45)' : 'rgba(192,132,252,0.45)';

    return new ImageResponse(
      (
        <div
          style={{
            width: '1200px',
            height: '630px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '56px 68px',
            backgroundColor: '#09090f',
            backgroundImage: `radial-gradient(circle at 85% 18%, ${accentGlow} 0%, transparent 52%), radial-gradient(circle at 12% 85%, rgba(234,179,8,0.18) 0%, transparent 45%)`,
            color: '#ffffff',
            fontFamily: 'sans-serif',
            position: 'relative',
          }}
        >
          {/* Inner Editorial Frame */}
          <div
            style={{
              position: 'absolute',
              inset: '24px',
              border: `1.5px solid ${borderTint}`,
              borderRadius: '28px',
              display: 'flex',
            }}
          />

          {/* Top Bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 2 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div
                style={{
                  display: 'flex',
                  fontSize: '30px',
                  fontWeight: 900,
                  letterSpacing: '0.14em',
                  color: '#ffffff',
                }}
              >
                <span style={{ color: accentColor }}>K</span>
                <span>-ORACLE</span>
              </div>
            </div>
            <div
              style={{
                padding: '10px 22px',
                borderRadius: '999px',
                border: `1.5px solid ${borderTint}`,
                backgroundColor: 'rgba(255,255,255,0.06)',
                color: accentColor,
                fontSize: '18px',
                fontWeight: 800,
                letterSpacing: '0.12em',
              }}
            >
              {badgeText}
            </div>
          </div>

          {/* Center Title */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
              maxWidth: '1020px',
              zIndex: 2,
            }}
          >
            <div
              style={{
                fontSize: title.length > 62 ? '48px' : '56px',
                fontWeight: 900,
                lineHeight: 1.2,
                letterSpacing: '-0.02em',
                color: '#ffffff',
              }}
            >
              {title}
            </div>
          </div>

          {/* Bottom Bar */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderTop: '1px solid rgba(255,255,255,0.12)',
              paddingTop: '24px',
              zIndex: 2,
            }}
          >
            <div style={{ fontSize: '20px', color: '#d4d4d8', fontWeight: 600 }}>
              Korean Four Pillars • 10-Year Daewoon • Cheongdam Personal Color
            </div>
            <div style={{ fontSize: '22px', color: '#fde047', fontWeight: 800, letterSpacing: '0.04em' }}>
              www.thekoracle.com
            </div>
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
        headers: {
          'Cache-Control': 'public, max-age=86400, s-maxage=2592000, stale-while-revalidate=86400',
        },
      }
    );
  } catch (err) {
    return new Response('Failed to generate OG image', { status: 500 });
  }
}
