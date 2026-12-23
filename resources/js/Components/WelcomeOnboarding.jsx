import ApplicationLogo from '@/Components/ApplicationLogo';
import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    CalendarCheck2,
    LogIn,
    MessageCircle,
    Sparkles,
    UserRound,
} from 'lucide-react';
import { useEffect, useState } from 'react';

export default function WelcomeOnboarding({
    isOpen,
    onComplete,
    canLogin = true,
    canRegister = true,
    user = null,
}) {
    const [isClosing, setIsClosing] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setIsClosing(false);
        }
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen) return undefined;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, [isOpen]);

    if (!isOpen) {
        return null;
    }

    const handleGuestAccess = () => {
        setIsClosing(true);
        setTimeout(() => {
            onComplete(true);
        }, 240);
    };

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label="Welcome Gate ABL"
            className={`fixed inset-0 z-[100] flex min-h-screen items-center justify-center overflow-y-auto bg-[#F8FAFC] px-4 py-10 transition-all duration-300 sm:px-6 ${
                isClosing
                    ? 'scale-[1.01] opacity-0'
                    : 'scale-100 opacity-100'
            }`}
        >
            {/* Ambient Emerald & Sky Light Gradients */}
            <div className="pointer-events-none fixed -right-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-[#10B981]/15 blur-3xl" />
            <div className="pointer-events-none fixed -bottom-32 -left-32 h-[28rem] w-[28rem] rounded-full bg-[#0EA5E9]/15 blur-3xl" />
            <div className="pointer-events-none fixed left-1/2 top-1/2 h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-200/20 blur-3xl" />

            {/* Subtle Decorative Sports Court Lines */}
            <svg
                aria-hidden="true"
                viewBox="0 0 1200 800"
                fill="none"
                className="pointer-events-none fixed inset-0 h-full w-full object-cover opacity-55"
                preserveAspectRatio="xMidYMid slice"
            >
                <rect
                    x="80"
                    y="70"
                    width="1040"
                    height="660"
                    rx="28"
                    stroke="#CBD5E1"
                    strokeWidth="1.5"
                    strokeOpacity="0.65"
                />
                <line
                    x1="600"
                    y1="70"
                    x2="600"
                    y2="730"
                    stroke="#CBD5E1"
                    strokeWidth="1.5"
                    strokeOpacity="0.65"
                />
                <circle
                    cx="600"
                    cy="400"
                    r="125"
                    stroke="#10B981"
                    strokeWidth="1.5"
                    strokeOpacity="0.22"
                />
                <circle
                    cx="600"
                    cy="400"
                    r="12"
                    stroke="#10B981"
                    strokeWidth="1.5"
                    strokeOpacity="0.3"
                />
                <rect
                    x="80"
                    y="230"
                    width="145"
                    height="340"
                    rx="10"
                    stroke="#0EA5E9"
                    strokeWidth="1.5"
                    strokeOpacity="0.2"
                />
                <rect
                    x="975"
                    y="230"
                    width="145"
                    height="340"
                    rx="10"
                    stroke="#0EA5E9"
                    strokeWidth="1.5"
                    strokeOpacity="0.2"
                />
                <line
                    x1="280"
                    y1="70"
                    x2="280"
                    y2="730"
                    stroke="#CBD5E1"
                    strokeWidth="1"
                    strokeDasharray="6 8"
                    strokeOpacity="0.5"
                />
                <line
                    x1="920"
                    y1="70"
                    x2="920"
                    y2="730"
                    stroke="#CBD5E1"
                    strokeWidth="1"
                    strokeDasharray="6 8"
                    strokeOpacity="0.5"
                />
            </svg>

            {/* Centered Modern Glassmorphism Card */}
            <div className="relative z-10 w-full max-w-xl rounded-3xl border border-slate-200/80 bg-white/90 p-7 shadow-xl shadow-slate-200/60 backdrop-blur-md sm:p-11">
                {/* Brand & Sport Categories */}
                <div className="flex flex-col items-center text-center">
                    <ApplicationLogo showText />

                    <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-slate-200/90 bg-slate-50/90 px-4 py-1.5 text-xs font-semibold text-slate-700 shadow-sm">
                        <span className="inline-flex items-center gap-1.5">
                            <span className="h-2 w-2 rounded-full bg-emerald-500" />
                            Futsal
                        </span>
                        <span className="text-slate-300">•</span>
                        <span className="inline-flex items-center gap-1.5">
                            <span className="h-2 w-2 rounded-full bg-sky-500" />
                            Padel
                        </span>
                        <span className="text-slate-300">•</span>
                        <span className="inline-flex items-center gap-1.5">
                            <span className="h-2 w-2 rounded-full bg-amber-500" />
                            Badminton
                        </span>
                    </div>

                    {/* Headline & Sub-headline */}
                    <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
                        Welcome to{' '}
                        <span className="bg-gradient-to-r from-emerald-600 to-sky-600 bg-clip-text text-transparent">
                            ABL
                        </span>
                    </h1>

                    <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-600 sm:text-base">
                        Pesan lapangan Futsal, Padel, dan Badminton favoritmu
                        lebih cepat, cek jadwal real-time, dan konfirmasi
                        langsung via WhatsApp.
                    </p>

                    {/* Subtle capability highlights */}
                    <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs font-medium text-slate-500">
                        <span className="inline-flex items-center gap-1.5">
                            <CalendarCheck2 className="h-4 w-4 text-emerald-500" />
                            Jadwal Real-Time
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <MessageCircle className="h-4 w-4 text-sky-500" />
                            Konfirmasi WhatsApp
                        </span>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-8 space-y-3.5">
                    {canLogin && (
                        <Link
                            href={route('login')}
                            onClick={() => onComplete(false)}
                            className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-[#10B981] px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-emerald-500/25 transition hover:bg-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
                        >
                            <LogIn className="h-4 w-4" />
                            <span>Masuk ke Akun</span>
                        </Link>
                    )}

                    {canRegister && (
                        <div className="flex flex-wrap items-center justify-center gap-2 pt-0.5 text-xs sm:text-sm">
                            <span className="text-slate-600">
                                Belum punya akun?
                            </span>
                            <Link
                                href={route('register')}
                                onClick={() => onComplete(false)}
                                className="font-bold text-emerald-600 underline decoration-emerald-300 underline-offset-4 transition hover:text-emerald-700"
                            >
                                Daftar Gratis
                            </Link>
                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                                <Sparkles className="h-3 w-3" />
                                Auto-fill data booking
                            </span>
                        </div>
                    )}

                    <div className="relative py-1">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-slate-200/80" />
                        </div>
                        <div className="relative flex justify-center text-xs">
                            <span className="bg-white/90 px-3 font-medium text-slate-400">
                                atau langsung cek jadwal
                            </span>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handleGuestAccess}
                        className="flex w-full items-center justify-center gap-2.5 rounded-2xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-300 focus:ring-offset-2"
                    >
                        <UserRound className="h-4 w-4 text-slate-500" />
                        <span>Masuk sebagai Tamu (Guest Mode)</span>
                        <ArrowRight className="h-4 w-4 text-slate-400" />
                    </button>

                    {user && (
                        <div className="pt-1 text-center">
                            <button
                                type="button"
                                onClick={handleGuestAccess}
                                className="text-xs font-semibold text-emerald-600 underline decoration-emerald-300 underline-offset-4 hover:text-emerald-700"
                            >
                                Anda sudah login sebagai {user.name} — Kembali ke
                                Landing Page
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
