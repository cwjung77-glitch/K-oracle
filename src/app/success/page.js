"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, CheckCircle } from 'lucide-react';

export default function SuccessPage() {
  const router = useRouter();
  const [countdown, setCountdown] = useState(3);
  const [targetLabel, setTargetLabel] = useState('your K-ORACLE VIP report');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const productParam = params.get('product');
    const planParam = params.get('plan');

    // Hydrate exact purchased tab & plan from Gumroad Redirect URL params (fixes cross-browser/email-link state loss)
    if (productParam && ['saju', 'beauty', 'daily'].includes(productParam)) {
      localStorage.setItem('purchasedProduct', productParam);
    }
    if (planParam && ['bundle', 'fullyear', 'q4', 'compatibility', 'daily'].includes(planParam)) {
      localStorage.setItem('purchasedPlan', planParam);
    }

    localStorage.setItem('hasPaid', 'true');

    const finalProduct = productParam || localStorage.getItem('purchasedProduct') || 'saju';
    if (finalProduct === 'beauty') setTargetLabel('your Cheongdam K-Beauty Masterplan');
    else if (finalProduct === 'daily') setTargetLabel('your Daily Deep Fortune & Bonus Amulet');
    else setTargetLabel('your K-ORACLE VIP Saju Masterplan');

    const interval = setInterval(() => {
      setCountdown((prev) => (prev > 1 ? prev - 1 : 1));
    }, 1000);

    const timeout = setTimeout(() => {
      router.push(`/?tab=${encodeURIComponent(finalProduct)}`);
    }, 2500);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [router]);

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-zinc-900/60 p-10 rounded-3xl border border-yellow-500/30 text-center animate-in zoom-in duration-500 shadow-[0_0_50px_rgba(234,179,8,0.15)]">
        <div className="w-20 h-20 bg-yellow-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="text-yellow-500" size={40} />
        </div>
        <h1 className="text-3xl font-black text-white mb-4">Payment Successful!</h1>
        <p className="text-zinc-300 mb-8 text-base leading-relaxed">
          Thank you! Unlocking <strong className="text-yellow-400">{targetLabel}</strong> right now.
        </p>

        <div className="flex items-center justify-center gap-3 text-yellow-500 font-bold">
          <Loader2 className="animate-spin" size={20} />
          Redirecting in {countdown}...
        </div>
      </div>
    </div>
  );
}
