import { usePage } from '@inertiajs/react';

export default function ApplicationLogo({
    className = '',
    imgClassName = 'h-10 w-auto rounded-xl object-contain',
    showText = false,
    logoSrc = null,
}) {
    const pageProps = usePage().props;
    const resolvedLogo = logoSrc || pageProps?.siteLogo || '/images/logo-abl.png';

    return (
        <div className={`inline-flex items-center gap-2.5 ${className}`}>
            <img
                src={resolvedLogo}
                alt="ABL - Arena Booking Lapangan"
                className={imgClassName}
                onError={(e) => {
                    if (!e.currentTarget.dataset.fallbackApplied) {
                        e.currentTarget.dataset.fallbackApplied = '1';
                        e.currentTarget.src = '/images/logo-abl.png';
                    }
                }}
            />
            {showText && (
                <div className="flex flex-col leading-none">
                    <span className="text-lg font-extrabold tracking-tight text-slate-900">
                        ABL
                    </span>
                    <span className="text-[11px] font-medium text-slate-500">
                        Arena Booking Lapangan
                    </span>
                </div>
            )}
        </div>
    );
}
