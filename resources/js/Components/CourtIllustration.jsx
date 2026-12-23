export default function CourtIllustration({ category }) {
    if (category === 'futsal') {
        return (
            <div className="relative flex h-44 w-full items-center justify-center overflow-hidden bg-gradient-to-br from-emerald-50 via-teal-50 to-white">
                <svg
                    viewBox="0 0 320 160"
                    className="h-36 w-64 text-emerald-500/80"
                    fill="none"
                >
                    <rect
                        x="16"
                        y="16"
                        width="288"
                        height="128"
                        rx="10"
                        className="fill-emerald-500/10 stroke-emerald-500"
                        strokeWidth="2.5"
                    />
                    <line
                        x1="160"
                        y1="16"
                        x2="160"
                        y2="144"
                        className="stroke-emerald-500"
                        strokeWidth="2"
                    />
                    <circle
                        cx="160"
                        cy="80"
                        r="24"
                        className="stroke-emerald-500"
                        strokeWidth="2"
                    />
                    <circle cx="160" cy="80" r="3" className="fill-emerald-600" />
                    <path
                        d="M16 48h34a32 32 0 0 1 0 64H16M304 48h-34a32 32 0 0 0 0 64h34"
                        className="stroke-emerald-500"
                        strokeWidth="2"
                    />
                </svg>
            </div>
        );
    }

    if (category === 'padel') {
        return (
            <div className="relative flex h-44 w-full items-center justify-center overflow-hidden bg-gradient-to-br from-sky-50 via-cyan-50 to-white">
                <svg
                    viewBox="0 0 320 160"
                    className="h-36 w-64 text-sky-500/80"
                    fill="none"
                >
                    <rect
                        x="24"
                        y="18"
                        width="272"
                        height="124"
                        rx="8"
                        className="fill-sky-500/10 stroke-sky-500"
                        strokeWidth="2.5"
                    />
                    <line
                        x1="160"
                        y1="14"
                        x2="160"
                        y2="146"
                        className="stroke-slate-700"
                        strokeWidth="2.5"
                        strokeDasharray="4 4"
                    />
                    <line
                        x1="78"
                        y1="18"
                        x2="78"
                        y2="142"
                        className="stroke-sky-500"
                        strokeWidth="1.8"
                    />
                    <line
                        x1="242"
                        y1="18"
                        x2="242"
                        y2="142"
                        className="stroke-sky-500"
                        strokeWidth="1.8"
                    />
                    <line
                        x1="78"
                        y1="80"
                        x2="242"
                        y2="80"
                        className="stroke-sky-500"
                        strokeWidth="1.8"
                    />
                </svg>
            </div>
        );
    }

    return (
        <div className="relative flex h-44 w-full items-center justify-center overflow-hidden bg-gradient-to-br from-amber-50 via-orange-50 to-white">
            <svg
                viewBox="0 0 320 160"
                className="h-36 w-64 text-amber-500/80"
                fill="none"
            >
                <rect
                    x="28"
                    y="20"
                    width="264"
                    height="120"
                    rx="6"
                    className="fill-amber-500/10 stroke-amber-500"
                    strokeWidth="2.5"
                />
                <rect
                    x="28"
                    y="34"
                    width="264"
                    height="92"
                    className="stroke-amber-500/70"
                    strokeWidth="1.5"
                />
                <line
                    x1="160"
                    y1="16"
                    x2="160"
                    y2="144"
                    className="stroke-slate-700"
                    strokeWidth="2.5"
                    strokeDasharray="4 4"
                />
                <line
                    x1="112"
                    y1="20"
                    x2="112"
                    y2="140"
                    className="stroke-amber-500"
                    strokeWidth="1.5"
                />
                <line
                    x1="208"
                    y1="20"
                    x2="208"
                    y2="140"
                    className="stroke-amber-500"
                    strokeWidth="1.5"
                />
                <line
                    x1="28"
                    y1="80"
                    x2="112"
                    y2="80"
                    className="stroke-amber-500"
                    strokeWidth="1.5"
                />
                <line
                    x1="208"
                    y1="80"
                    x2="292"
                    y2="80"
                    className="stroke-amber-500"
                    strokeWidth="1.5"
                />
            </svg>
        </div>
    );
}
