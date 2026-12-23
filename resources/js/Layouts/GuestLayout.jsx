import ApplicationLogo from '@/Components/ApplicationLogo';
import { Link } from '@inertiajs/react';

export default function GuestLayout({ children, title, subtitle }) {
    return (
        <div className="relative flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-10">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-emerald-50/80 to-transparent" />

            <div className="relative z-10 mb-6 flex flex-col items-center text-center">
                <Link
                    href="/"
                    className="flex flex-col items-center gap-2 transition hover:opacity-90"
                >
                    <ApplicationLogo imgClassName="h-16 w-auto rounded-2xl object-contain" />
                </Link>
                {title && (
                    <h1 className="mt-6 text-2xl font-bold tracking-tight text-slate-900">
                        {title}
                    </h1>
                )}
                {subtitle && (
                    <p className="mt-1.5 max-w-sm text-sm text-slate-600">
                        {subtitle}
                    </p>
                )}
            </div>

            <div className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                {children}
            </div>

            <div className="relative z-10 mt-6 text-center">
                <Link
                    href="/"
                    className="text-sm font-medium text-slate-500 transition hover:text-emerald-600"
                >
                    &larr; Kembali ke Beranda ABL
                </Link>
            </div>
        </div>
    );
}
