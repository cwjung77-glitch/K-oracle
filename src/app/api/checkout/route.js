import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const body = await req.json();
    const { productId, email, activeTab } = body;

    console.log(`[Gumroad Checkout] Routing for ${activeTab} report (${productId})`);

    let baseGumroadUrl = '';

    // Map productId to Gumroad URL
    if (activeTab === 'beauty') {
      baseGumroadUrl = 'https://jungler82.gumroad.com/l/dcgyl'; // $9.99
    } else if (activeTab === 'daily' || productId === 'daily') {
      baseGumroadUrl = 'https://jungler82.gumroad.com/l/zildp'; // $0.99
    } else if (productId === 'q4' || productId === 'compatibility') {
      baseGumroadUrl = 'https://jungler82.gumroad.com/l/unhqnj'; // $4.99
    } else if (productId === 'fullyear') {
      baseGumroadUrl = 'https://jungler82.gumroad.com/l/chtgks'; // $9.99
    } else {
      baseGumroadUrl = 'https://jungler82.gumroad.com/l/zvlaq'; // $11.99 VIP Masterplan
    }

    // Direct-to-checkout (?wanted=true) + prefill email to eliminate double-typing friction
    const urlObj = new URL(baseGumroadUrl);
    urlObj.searchParams.set('wanted', 'true');
    if (email && typeof email === 'string' && email.includes('@')) {
      urlObj.searchParams.set('email', email.trim());
    }

    return NextResponse.json({
      success: true,
      checkoutUrl: urlObj.toString(),
      message: 'Redirecting to instant Gumroad Checkout',
    });
  } catch (error) {
    console.error('[Checkout Error]', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
