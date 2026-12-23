import ApplicationLogo from '@/Components/ApplicationLogo';
import CourtIllustration from '@/Components/CourtIllustration';
import WelcomeOnboarding from '@/Components/WelcomeOnboarding';
import { Head, Link, router } from '@inertiajs/react';
import AOS from 'aos';
import {
    ArrowRight,
    Building2,
    Calendar,
    Car,
    CheckCircle2,
    ChevronRight,
    Clock,
    Coffee,
    Droplets,
    Lock,
    LogOut,
    MapPin,
    Menu,
    MessageCircle,
    Phone,
    ShieldCheck,
    Sparkles,
    Trophy,
    User,
    Users,
    Wifi,
    X,
    Zap,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

const WELCOME_STORAGE_KEY = 'abl_has_seen_welcome';

const OPERATING_HOURS = Array.from({ length: 15 }, (_, index) => {
    const startHour = 8 + index;
    const endHour = startHour + 1;
    const pad = (n) => String(n).padStart(2, '0');
    return {
        index,
        start: `${pad(startHour)}:00`,
        end: `${pad(endHour)}:00`,
        label: `${pad(startHour)}:00 - ${pad(endHour)}:00`,
    };
});

const CATEGORY_META = {
    futsal: {
        label: 'Futsal',
        badge: 'border-emerald-200 bg-emerald-50 text-emerald-700',
        dot: 'bg-emerald-500',
    },
    padel: {
        label: 'Padel',
        badge: 'border-sky-200 bg-sky-50 text-sky-700',
        dot: 'bg-sky-500',
    },
    badminton: {
        label: 'Badminton',
        badge: 'border-amber-200 bg-amber-50 text-amber-700',
        dot: 'bg-amber-500',
    },
};

const FACILITIES = [
    {
        icon: Car,
        title: 'Parkir Luas & Aman',
        desc: 'Area parkir mobil dan motor lega dengan pengawasan CCTV 24 jam.',
    },
    {
        icon: Droplets,
        title: 'Ruang Ganti & Shower',
        desc: 'Kamar bilas bersih dilengkapi air hangat dan loker penyimpanan.',
    },
    {
        icon: Building2,
        title: 'Musholla Nyaman',
        desc: 'Area ibadah bersih, sejuk, dan terpisah untuk pria dan wanita.',
    },
    {
        icon: Coffee,
        title: 'Kantin & Sport Cafe',
        desc: 'Minuman isotonik dingin, kopi, dan camilan sehat setelah bertanding.',
    },
    {
        icon: Trophy,
        title: 'Sewa Raket & Bola',
        desc: 'Tersedia penyewaan raket padel, raket badminton, bola futsal & rompi.',
    },
    {
        icon: Wifi,
        title: 'Wi-Fi & Lounge',
        desc: 'Area tunggu nyaman dengan Wi-Fi cepat dan tribun penonton.',
    },
];

function formatRupiah(amount) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(amount);
}

function formatDisplayDate(isoDate) {
    if (!isoDate || !isoDate.includes('-')) return isoDate || '';
    const [year, month, day] = isoDate.split('-');
    return `${day}/${month}/${year}`;
}

function getOffsetDate(days) {
    const date = new Date();
    date.setDate(date.getDate() + days);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

export default function Welcome({
    auth,
    courts = [],
    bookedSlots = [],
    selectedDate,
    adminWhatsapp = '6285790559912',
    canLogin = true,
    canRegister = true,
}) {
    const user = auth?.user ?? null;
    const todayString = useMemo(() => getOffsetDate(0), []);
    const tomorrowString = useMemo(() => getOffsetDate(1), []);
    const dayAfterString = useMemo(() => getOffsetDate(2), []);

    const [showOnboarding, setShowOnboarding] = useState(() => {
        if (user || typeof window === 'undefined') return false;
        try {
            return window.localStorage.getItem(WELCOME_STORAGE_KEY) !== 'true';
        } catch {
            return false;
        }
    });

    const handleCompleteOnboarding = (closeOverlay = true) => {
        try {
            window.localStorage.setItem(WELCOME_STORAGE_KEY, 'true');
        } catch {
            // Ignore storage errors in restricted browsing modes.
        }
        if (closeOverlay) {
            setShowOnboarding(false);
        }
    };

    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [activeCategory, setActiveCategory] = useState('all');
    const [selectedCourtId, setSelectedCourtId] = useState(
        courts[0]?.id ?? null,
    );
    const [bookingDate, setBookingDate] = useState(
        selectedDate || todayString,
    );
    const [isLoadingSlots, setIsLoadingSlots] = useState(false);
    const [selectedSlotIndices, setSelectedSlotIndices] = useState([]);

    const [customerName, setCustomerName] = useState(user?.name ?? '');
    const [customerWhatsapp, setCustomerWhatsapp] = useState(
        user?.whatsapp_number ?? '',
    );
    const [notes, setNotes] = useState('');
    const [formError, setFormError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [bookingSuccess, setBookingSuccess] = useState(null);

    useEffect(() => {
        if (selectedDate) {
            setBookingDate(selectedDate);
        }
    }, [selectedDate]);

    useEffect(() => {
        if (user) {
            setCustomerName((prev) => prev || user.name || '');
            setCustomerWhatsapp((prev) => prev || user.whatsapp_number || '');
        }
    }, [user]);

    useEffect(() => {
        if (
            courts.length > 0 &&
            !courts.some((court) => court.id === selectedCourtId)
        ) {
            setSelectedCourtId(courts[0].id);
        }
    }, [courts, selectedCourtId]);

    useEffect(() => {
        if (!showOnboarding) {
            const timer = setTimeout(() => AOS.refreshHard(), 80);
            return () => clearTimeout(timer);
        }
        return undefined;
    }, [showOnboarding, activeCategory]);

    const filteredCourts = useMemo(() => {
        if (activeCategory === 'all') return courts;
        return courts.filter((court) => court.category === activeCategory);
    }, [courts, activeCategory]);

    const selectedCourt = useMemo(
        () => courts.find((court) => court.id === selectedCourtId) ?? courts[0],
        [courts, selectedCourtId],
    );

    const isSlotBooked = (courtId, slot) => {
        if (!courtId) return false;
        return bookedSlots.some(
            (booked) =>
                Number(booked.court_id) === Number(courtId) &&
                slot.start < booked.end_time &&
                slot.end > booked.start_time,
        );
    };

    const getAvailableCountForCourt = (courtId) =>
        OPERATING_HOURS.filter((slot) => !isSlotBooked(courtId, slot)).length;

    const totalAvailableToday = useMemo(
        () =>
            courts.reduce(
                (sum, court) => sum + getAvailableCountForCourt(court.id),
                0,
            ),
        [courts, bookedSlots],
    );

    const handleDateChange = (newDate) => {
        if (!newDate) return;
        setBookingDate(newDate);
        setSelectedSlotIndices([]);
        setFormError('');
        setIsLoadingSlots(true);

        router.get(
            route('home'),
            { date: newDate },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
                only: ['bookedSlots', 'selectedDate'],
                onFinish: () => setIsLoadingSlots(false),
            },
        );
    };

    const handleSelectCourt = (courtId, shouldScroll = false) => {
        setSelectedCourtId(courtId);
        setSelectedSlotIndices([]);
        setFormError('');
        if (shouldScroll) {
            document
                .getElementById('cek-jadwal')
                ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    const handleToggleSlot = (slotIndex) => {
        setFormError('');
        const slot = OPERATING_HOURS[slotIndex];
        if (!slot || isSlotBooked(selectedCourt?.id, slot)) return;

        if (selectedSlotIndices.length === 0) {
            setSelectedSlotIndices([slotIndex]);
            return;
        }

        const min = Math.min(...selectedSlotIndices);
        const max = Math.max(...selectedSlotIndices);

        // Toggle off if clicking edge of current selection
        if (selectedSlotIndices.includes(slotIndex)) {
            if (slotIndex === min && slotIndex === max) {
                setSelectedSlotIndices([]);
            } else if (slotIndex === min) {
                setSelectedSlotIndices(
                    selectedSlotIndices.filter((i) => i !== min),
                );
            } else if (slotIndex === max) {
                setSelectedSlotIndices(
                    selectedSlotIndices.filter((i) => i !== max),
                );
            } else {
                setSelectedSlotIndices([slotIndex]);
            }
            return;
        }

        // Extend contiguous range if adjacent
        if (slotIndex === min - 1 || slotIndex === max + 1) {
            setSelectedSlotIndices(
                [...selectedSlotIndices, slotIndex].sort((a, b) => a - b),
            );
            return;
        }

        // Non-adjacent click starts a clean new selection
        setSelectedSlotIndices([slotIndex]);
    };

    const selectedTimeRange = useMemo(() => {
        if (selectedSlotIndices.length === 0) return null;
        const sorted = [...selectedSlotIndices].sort((a, b) => a - b);
        const first = OPERATING_HOURS[sorted[0]];
        const last = OPERATING_HOURS[sorted[sorted.length - 1]];
        return {
            start: first.start,
            end: last.end,
            hours: sorted.length,
            label: `${first.start} - ${last.end}`,
        };
    }, [selectedSlotIndices]);

    const totalCost = useMemo(() => {
        if (!selectedCourt || !selectedTimeRange) return 0;
        return selectedCourt.price_per_hour * selectedTimeRange.hours;
    }, [selectedCourt, selectedTimeRange]);

    const handleWhatsAppBooking = async (e) => {
        e.preventDefault();
        setFormError('');
        setBookingSuccess(null);

        if (!selectedCourt) {
            setFormError('Silakan pilih lapangan terlebih dahulu.');
            return;
        }
        if (!selectedTimeRange) {
            setFormError(
                'Silakan pilih minimal satu slot jam yang masih tersedia.',
            );
            return;
        }
        if (!customerName.trim()) {
            setFormError('Nama pemesan wajib diisi.');
            return;
        }
        if (!customerWhatsapp.trim()) {
            setFormError('Nomor WhatsApp wajib diisi.');
            return;
        }

        const csrfToken = document
            .querySelector('meta[name="csrf-token"]')
            ?.getAttribute('content');

        setIsSubmitting(true);

        try {
            const response = await fetch(route('bookings.store'), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    ...(csrfToken ? { 'X-CSRF-TOKEN': csrfToken } : {}),
                },
                body: JSON.stringify({
                    court_id: selectedCourt.id,
                    booking_date: bookingDate,
                    start_time: selectedTimeRange.start,
                    end_time: selectedTimeRange.end,
                    customer_name: customerName.trim(),
                    customer_whatsapp: customerWhatsapp.trim(),
                    notes: notes.trim() || null,
                }),
            });

            const payload = await response.json().catch(() => ({}));

            if (!response.ok) {
                const firstFieldError = Object.values(
                    payload?.errors ?? {},
                )?.[0]?.[0];
                setFormError(
                    payload?.errors?.slot?.[0] ||
                        firstFieldError ||
                        payload?.message ||
                        'Gagal menyimpan booking. Silakan periksa kembali data Anda.',
                );
                router.reload({
                    only: ['bookedSlots'],
                    preserveScroll: true,
                });
                return;
            }

            setSelectedSlotIndices([]);
            setNotes('');
            setBookingSuccess({
                message:
                    payload?.message ||
                    'Booking berhasil disimpan! Silakan lanjutkan konfirmasi di WhatsApp.',
                whatsappUrl: payload?.whatsapp_url || '',
            });

            router.reload({
                only: ['bookedSlots'],
                preserveScroll: true,
            });

            if (payload?.whatsapp_url) {
                window.open(
                    payload.whatsapp_url,
                    '_blank',
                    'noopener,noreferrer',
                );
            }
        } catch {
            setFormError(
                'Koneksi terganggu saat mengirim booking. Silakan coba lagi.',
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    const navItems = [
        { label: 'Beranda', href: '#beranda' },
        { label: 'Daftar Lapangan', href: '#daftar-lapangan' },
        { label: 'Cek Jadwal', href: '#cek-jadwal' },
        { label: 'Cara Booking', href: '#cara-booking' },
        { label: 'Fasilitas', href: '#fasilitas' },
    ];

    return (
        <>
            <Head title="Booking Lapangan Futsal, Padel & Badminton" />

            <WelcomeOnboarding
                isOpen={showOnboarding}
                onComplete={handleCompleteOnboarding}
                canLogin={canLogin}
                canRegister={canRegister}
                user={user}
            />

            <div className="min-h-screen bg-white text-slate-900">
                {/* Navbar Sticky */}
                <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
                    <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                        <Link href="/" className="shrink-0">
                            <ApplicationLogo showText />
                        </Link>

                        <nav className="hidden items-center gap-7 lg:flex">
                            {navItems.map((item) => (
                                <a
                                    key={item.href}
                                    href={item.href}
                                    className="text-sm font-medium text-slate-600 transition hover:text-emerald-600"
                                >
                                    {item.label}
                                </a>
                            ))}
                        </nav>

                        <div className="hidden items-center gap-3 lg:flex">
                            {user ? (
                                <>
                                    {user.role === 'admin' && (
                                        <Link
                                            href={route('admin.dashboard')}
                                            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-sm font-semibold text-white shadow-sm shadow-emerald-500/20 transition hover:bg-emerald-600"
                                        >
                                            <span>Panel Admin</span>
                                        </Link>
                                    )}
                                    <Link
                                        href={route('profile.edit')}
                                        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
                                    >
                                        <User className="h-4 w-4 text-emerald-600" />
                                        <span>{user.name}</span>
                                        {user.role === 'admin' && (
                                            <span className="rounded-md bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-emerald-700">
                                                Admin
                                            </span>
                                        )}
                                    </Link>
                                    <Link
                                        href={route('logout')}
                                        method="post"
                                        as="button"
                                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                                    >
                                        <LogOut className="h-4 w-4" />
                                        <span>Keluar</span>
                                    </Link>
                                </>
                            ) : (
                                <>
                                    {canLogin && (
                                        <Link
                                            href={route('login')}
                                            className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                                        >
                                            Masuk
                                        </Link>
                                    )}
                                    {canRegister && (
                                        <Link
                                            href={route('register')}
                                            className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-emerald-500/20 transition hover:bg-emerald-600"
                                        >
                                            Daftar Akun
                                        </Link>
                                    )}
                                </>
                            )}
                        </div>

                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen((prev) => !prev)}
                            className="inline-flex items-center justify-center rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 lg:hidden"
                            aria-label="Toggle Menu"
                        >
                            {mobileMenuOpen ? (
                                <X className="h-5 w-5" />
                            ) : (
                                <Menu className="h-5 w-5" />
                            )}
                        </button>
                    </div>

                    {mobileMenuOpen && (
                        <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
                            <div className="flex flex-col space-y-2">
                                {navItems.map((item) => (
                                    <a
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-emerald-600"
                                    >
                                        {item.label}
                                    </a>
                                ))}
                            </div>
                            <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-4">
                                {user ? (
                                    <>
                                        {user.role === 'admin' && (
                                            <Link
                                                href={route('admin.dashboard')}
                                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white"
                                            >
                                                Panel Admin
                                            </Link>
                                        )}
                                        <Link
                                            href={route('profile.edit')}
                                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-700"
                                        >
                                            <User className="h-4 w-4 text-emerald-600" />
                                            Profil ({user.name})
                                        </Link>
                                        <Link
                                            href={route('logout')}
                                            method="post"
                                            as="button"
                                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600"
                                        >
                                            <LogOut className="h-4 w-4" />
                                            Keluar
                                        </Link>
                                    </>
                                ) : (
                                    <>
                                        {canLogin && (
                                            <Link
                                                href={route('login')}
                                                className="rounded-xl border border-slate-200 px-4 py-2.5 text-center text-sm font-semibold text-slate-700"
                                            >
                                                Masuk
                                            </Link>
                                        )}
                                        {canRegister && (
                                            <Link
                                                href={route('register')}
                                                className="rounded-xl bg-emerald-500 px-4 py-2.5 text-center text-sm font-semibold text-white"
                                            >
                                                Daftar Akun
                                            </Link>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>
                    )}
                </header>

                {/* Hero Section */}
                <section
                    id="beranda"
                    className="relative overflow-hidden bg-gradient-to-b from-slate-50 via-white to-white pb-14 pt-12 sm:pb-20 sm:pt-16"
                >
                    <div className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-emerald-100/50 blur-3xl" />
                    <div className="pointer-events-none absolute -bottom-16 left-0 h-80 w-80 rounded-full bg-sky-100/50 blur-3xl" />

                    <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
                        <div className="lg:col-span-7" data-aos="fade-right">
                            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-700">
                                <Zap className="h-3.5 w-3.5 text-emerald-600" />
                                <span>
                                    Booking Cepat • Konfirmasi Langsung via
                                    WhatsApp
                                </span>
                            </div>

                            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.12]">
                                Pesan Lapangan{' '}
                                <span className="text-emerald-600">
                                    Futsal, Padel &amp; Badminton
                                </span>{' '}
                                Favoritmu dalam Hitungan Detik.
                            </h1>

                            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                                Cek ketersediaan jadwal lapangan secara
                                real-time, pilih jam bermain yang masih kosong,
                                lalu konfirmasi langsung ke WhatsApp Admin GOR
                                tanpa ribet dan tanpa biaya admin tambahan.
                            </p>

                            <div className="mt-8 flex flex-wrap items-center gap-3.5">
                                <a
                                    href="#cek-jadwal"
                                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-semibold text-white shadow-sm shadow-emerald-500/25 transition hover:bg-emerald-600"
                                >
                                    <Calendar className="h-4 w-4" />
                                    <span>Lihat Jadwal &amp; Booking</span>
                                    <ArrowRight className="h-4 w-4" />
                                </a>
                                <a
                                    href="#daftar-lapangan"
                                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
                                >
                                    <span>Jelajahi Lapangan</span>
                                </a>
                            </div>

                            <div className="mt-8 grid max-w-lg grid-cols-3 gap-4 border-t border-slate-200/80 pt-6">
                                <div>
                                    <p className="text-2xl font-extrabold text-slate-900">
                                        {courts.length}
                                    </p>
                                    <p className="text-xs font-medium text-slate-500">
                                        Lapangan Aktif
                                    </p>
                                </div>
                                <div>
                                    <p className="text-2xl font-extrabold text-emerald-600">
                                        08:00–23:00
                                    </p>
                                    <p className="text-xs font-medium text-slate-500">
                                        Jam Operasional
                                    </p>
                                </div>
                                <div>
                                    <p className="text-2xl font-extrabold text-slate-900">
                                        Gratis
                                    </p>
                                    <p className="text-xs font-medium text-slate-500">
                                        Tanpa Biaya Admin
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Hero Summary Card */}
                        <div
                            className="lg:col-span-5"
                            data-aos="fade-left"
                            data-aos-delay="120"
                        >
                            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
                                            Ringkasan Jadwal
                                        </p>
                                        <h2 className="mt-0.5 text-lg font-bold text-slate-900">
                                            Ketersediaan{' '}
                                            {formatDisplayDate(bookingDate)}
                                        </h2>
                                    </div>
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                                        {totalAvailableToday} Slot Tersedia
                                    </span>
                                </div>

                                <div className="mt-4 space-y-3">
                                    {courts.slice(0, 4).map((court) => {
                                        const meta =
                                            CATEGORY_META[court.category] ??
                                            CATEGORY_META.futsal;
                                        const avail = getAvailableCountForCourt(
                                            court.id,
                                        );

                                        return (
                                            <button
                                                key={court.id}
                                                type="button"
                                                onClick={() =>
                                                    handleSelectCourt(
                                                        court.id,
                                                        true,
                                                    )
                                                }
                                                className="flex w-full items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 text-left transition hover:border-emerald-300 hover:bg-emerald-50/40"
                                            >
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <span
                                                            className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${meta.badge}`}
                                                        >
                                                            {meta.label}
                                                        </span>
                                                        <span className="text-sm font-semibold text-slate-900">
                                                            {court.name}
                                                        </span>
                                                    </div>
                                                    <p className="mt-1 text-xs text-slate-500">
                                                        {formatRupiah(
                                                            court.price_per_hour,
                                                        )}{' '}
                                                        / jam
                                                    </p>
                                                </div>

                                                <div className="flex items-center gap-2">
                                                    <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-emerald-700 shadow-sm ring-1 ring-slate-200">
                                                        {avail} slot
                                                    </span>
                                                    <ChevronRight className="h-4 w-4 text-slate-400" />
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>

                                <a
                                    href="#cek-jadwal"
                                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                                >
                                    <Clock className="h-4 w-4 text-emerald-400" />
                                    <span>Cek Semua Slot Jam</span>
                                </a>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Banner Ajakan Membuat Akun */}
                <section className="bg-white py-6">
                    <div
                        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
                        data-aos="fade-up"
                    >
                        {user ? (
                            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-sky-50 p-6 shadow-sm sm:flex-row sm:items-center">
                                <div className="flex items-start gap-4">
                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-sm">
                                        <ShieldCheck className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-slate-900">
                                            Halo, {user.name}! Auto-Fill Akun
                                            Sudah Aktif
                                        </h3>
                                        <p className="mt-1 text-sm text-slate-600">
                                            Nama dan nomor WhatsApp Anda (
                                            <span className="font-semibold text-emerald-700">
                                                {user.whatsapp_number ||
                                                    'Belum diisi'}
                                            </span>
                                            ) otomatis terisi pada formulir
                                            booking di bawah.
                                        </p>
                                    </div>
                                </div>
                                <Link
                                    href={route('profile.edit')}
                                    className="inline-flex shrink-0 items-center justify-center rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50"
                                >
                                    Kelola Profil
                                </Link>
                            </div>
                        ) : (
                            <div className="relative overflow-hidden rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-sky-50 p-6 shadow-sm sm:p-8">
                                <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                                    <div className="max-w-2xl">
                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100/80 px-3 py-1 text-xs font-semibold text-emerald-800">
                                            <Sparkles className="h-3.5 w-3.5" />
                                            Gratis &amp; Praktis untuk Member
                                        </span>
                                        <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
                                            Main Lebih Rutin? Buat Akun Dulu
                                            Biar Makin Praktis!
                                        </h2>
                                        <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
                                            <div className="flex items-start gap-2 text-sm text-slate-700">
                                                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                                                <span>
                                                    Nama &amp; nomor WhatsApp
                                                    terisi otomatis saat
                                                    booking.
                                                </span>
                                            </div>
                                            <div className="flex items-start gap-2 text-sm text-slate-700">
                                                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                                                <span>
                                                    Pesan lapangan favorit lebih
                                                    cepat tanpa ketik ulang.
                                                </span>
                                            </div>
                                            <div className="flex items-start gap-2 text-sm text-slate-700">
                                                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                                                <span>
                                                    Tetap bisa booking mode tamu
                                                    kapan saja tanpa login.
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex shrink-0 flex-col items-stretch gap-2.5 sm:flex-row sm:items-center lg:flex-col lg:items-end">
                                        {canRegister && (
                                            <Link
                                                href={route('register')}
                                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-white shadow-sm shadow-emerald-500/20 transition hover:bg-emerald-600"
                                            >
                                                <span>Buat Akun Gratis</span>
                                                <ArrowRight className="h-4 w-4" />
                                            </Link>
                                        )}
                                        {canLogin && (
                                            <p className="text-center text-sm text-slate-600">
                                                Sudah punya akun?{' '}
                                                <Link
                                                    href={route('login')}
                                                    className="font-semibold text-emerald-600 underline decoration-emerald-300 underline-offset-4 hover:text-emerald-700"
                                                >
                                                    Masuk di sini
                                                </Link>
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </section>

                {/* Daftar Lapangan */}
                <section
                    id="daftar-lapangan"
                    className="bg-slate-50/70 py-14 sm:py-20"
                >
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div
                            className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end"
                            data-aos="fade-up"
                        >
                            <div>
                                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                                    Pilihan Arena Terbaik
                                </span>
                                <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                                    Daftar Lapangan Olahraga
                                </h2>
                                <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
                                    Pilih kategori olahraga favorit Anda, lihat
                                    spesifikasi lapangan, lalu klik{' '}
                                    <strong>Pilih Jadwal</strong> untuk melihat
                                    slot jam tersedia.
                                </p>
                            </div>

                            {/* Filter Tabs */}
                            <div className="inline-flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm">
                                {[
                                    { key: 'all', label: 'Semua' },
                                    { key: 'futsal', label: 'Futsal' },
                                    { key: 'padel', label: 'Padel' },
                                    { key: 'badminton', label: 'Badminton' },
                                ].map((tab) => {
                                    const isActive = activeCategory === tab.key;
                                    const count =
                                        tab.key === 'all'
                                            ? courts.length
                                            : courts.filter(
                                                  (c) => c.category === tab.key,
                                              ).length;

                                    return (
                                        <button
                                            key={tab.key}
                                            type="button"
                                            onClick={() =>
                                                setActiveCategory(tab.key)
                                            }
                                            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                                                isActive
                                                    ? 'bg-emerald-500 text-white shadow-sm'
                                                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                                            }`}
                                        >
                                            <span>{tab.label}</span>
                                            <span
                                                className={`rounded-md px-1.5 py-0.5 text-[11px] ${
                                                    isActive
                                                        ? 'bg-emerald-600 text-white'
                                                        : 'bg-slate-100 text-slate-500'
                                                }`}
                                            >
                                                {count}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {filteredCourts.map((court, index) => {
                                const meta =
                                    CATEGORY_META[court.category] ??
                                    CATEGORY_META.futsal;
                                const availableCount =
                                    getAvailableCountForCourt(court.id);
                                const isSelected =
                                    Number(selectedCourt?.id) ===
                                    Number(court.id);

                                return (
                                    <div
                                        key={court.id}
                                        data-aos="fade-up"
                                        data-aos-delay={Math.min(
                                            index * 80,
                                            240,
                                        )}
                                        className={`group flex flex-col overflow-hidden rounded-2xl border bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
                                            isSelected
                                                ? 'border-emerald-400 ring-2 ring-emerald-500/15'
                                                : 'border-slate-200'
                                        }`}
                                    >
                                        <div className="relative overflow-hidden border-b border-slate-100">
                                            {court.image_url ? (
                                                <img
                                                    src={court.image_url}
                                                    alt={court.name}
                                                    className="h-44 w-full object-cover transition duration-300 group-hover:scale-105"
                                                />
                                            ) : (
                                                <CourtIllustration
                                                    category={court.category}
                                                />
                                            )}

                                            <div className="absolute left-3.5 top-3.5">
                                                <span
                                                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold shadow-sm backdrop-blur ${meta.badge}`}
                                                >
                                                    <span
                                                        className={`h-1.5 w-1.5 rounded-full ${meta.dot}`}
                                                    />
                                                    {meta.label}
                                                </span>
                                            </div>

                                            <div className="absolute bottom-3 right-3.5 rounded-lg bg-white/95 px-2.5 py-1 text-xs font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200/80">
                                                {availableCount} slot tersedia
                                            </div>
                                        </div>

                                        <div className="flex flex-1 flex-col p-5">
                                            <h3 className="text-lg font-bold text-slate-900">
                                                {court.name}
                                            </h3>
                                            <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                                                {court.description ||
                                                    'Lapangan berkualitas tinggi siap digunakan untuk latihan maupun pertandingan.'}
                                            </p>

                                            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                                                <div>
                                                    <p className="text-xs text-slate-500">
                                                        Tarif Sewa
                                                    </p>
                                                    <p className="text-lg font-extrabold text-slate-900">
                                                        {formatRupiah(
                                                            court.price_per_hour,
                                                        )}
                                                        <span className="text-xs font-medium text-slate-500">
                                                            {' '}
                                                            / jam
                                                        </span>
                                                    </p>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleSelectCourt(
                                                            court.id,
                                                            true,
                                                        )
                                                    }
                                                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                                                        isSelected
                                                            ? 'bg-emerald-600 text-white shadow-sm'
                                                            : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-500 hover:text-white'
                                                    }`}
                                                >
                                                    <span>Pilih Jadwal</span>
                                                    <ArrowRight className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* Widget Cek Jadwal & Form Booking WhatsApp */}
                <section id="cek-jadwal" className="bg-white py-14 sm:py-20">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="mb-8" data-aos="fade-up">
                            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                                Jadwal Real-Time
                            </span>
                            <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                                Cek Ketersediaan &amp; Booking via WhatsApp
                            </h2>
                            <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
                                Pilih lapangan, tentukan tanggal bermain, lalu
                                klik satu atau beberapa slot jam berurutan yang
                                masih tersedia.
                            </p>
                        </div>

                        <div className="grid gap-8 lg:grid-cols-12">
                            {/* Left: Date & Time Grid */}
                            <div
                                data-aos="fade-up"
                                data-aos-delay="80"
                                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:col-span-7"
                            >
                                {/* Court Selector & Date Picker */}
                                <div className="grid gap-4 border-b border-slate-100 pb-5 sm:grid-cols-2">
                                    <div>
                                        <label
                                            htmlFor="court-select"
                                            className="block text-xs font-semibold uppercase tracking-wider text-slate-500"
                                        >
                                            Pilih Lapangan
                                        </label>
                                        <select
                                            id="court-select"
                                            value={selectedCourt?.id ?? ''}
                                            onChange={(e) =>
                                                handleSelectCourt(
                                                    Number(e.target.value),
                                                    false,
                                                )
                                            }
                                            className="mt-1.5 w-full rounded-xl border-slate-200 bg-slate-50 text-sm font-semibold text-slate-900 shadow-sm focus:border-emerald-500 focus:bg-white focus:ring-emerald-500"
                                        >
                                            {courts.map((court) => (
                                                <option
                                                    key={court.id}
                                                    value={court.id}
                                                >
                                                    {
                                                        CATEGORY_META[
                                                            court.category
                                                        ]?.label
                                                    }{' '}
                                                    — {court.name} (
                                                    {formatRupiah(
                                                        court.price_per_hour,
                                                    )}
                                                    /jam)
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="booking-date"
                                            className="block text-xs font-semibold uppercase tracking-wider text-slate-500"
                                        >
                                            Tanggal Bermain
                                        </label>
                                        <input
                                            id="booking-date"
                                            type="date"
                                            min={todayString}
                                            value={bookingDate}
                                            onChange={(e) =>
                                                handleDateChange(e.target.value)
                                            }
                                            className="mt-1.5 w-full rounded-xl border-slate-200 bg-slate-50 text-sm font-semibold text-slate-900 shadow-sm focus:border-emerald-500 focus:bg-white focus:ring-emerald-500"
                                        />
                                    </div>
                                </div>

                                {/* Quick date buttons & legend */}
                                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                                    <div className="flex flex-wrap items-center gap-2">
                                        {[
                                            {
                                                label: 'Hari Ini',
                                                value: todayString,
                                            },
                                            {
                                                label: 'Besok',
                                                value: tomorrowString,
                                            },
                                            {
                                                label: 'Lusa',
                                                value: dayAfterString,
                                            },
                                        ].map((quick) => (
                                            <button
                                                key={quick.value}
                                                type="button"
                                                onClick={() =>
                                                    handleDateChange(
                                                        quick.value,
                                                    )
                                                }
                                                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                                                    bookingDate === quick.value
                                                        ? 'bg-emerald-500 text-white shadow-sm'
                                                        : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                                                }`}
                                            >
                                                {quick.label}
                                            </button>
                                        ))}
                                    </div>

                                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                                        <span className="inline-flex items-center gap-1.5">
                                            <span className="h-3 w-3 rounded border border-emerald-200 bg-emerald-50" />
                                            Tersedia
                                        </span>
                                        <span className="inline-flex items-center gap-1.5">
                                            <span className="h-3 w-3 rounded bg-emerald-500" />
                                            Dipilih
                                        </span>
                                        <span className="inline-flex items-center gap-1.5">
                                            <span className="h-3 w-3 rounded border border-slate-200 bg-slate-200" />
                                            Booked
                                        </span>
                                    </div>
                                </div>

                                {/* Time Slots Grid */}
                                <div className="mt-5">
                                    <div className="mb-3 flex items-center justify-between">
                                        <p className="text-sm font-semibold text-slate-800">
                                            Pilih Slot Jam (08:00 – 23:00 WIB)
                                        </p>
                                        {isLoadingSlots && (
                                            <span className="text-xs font-medium text-emerald-600">
                                                Memuat jadwal...
                                            </span>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                                        {OPERATING_HOURS.map((slot) => {
                                            const booked = isSlotBooked(
                                                selectedCourt?.id,
                                                slot,
                                            );
                                            const isSelected =
                                                selectedSlotIndices.includes(
                                                    slot.index,
                                                );

                                            return (
                                                <button
                                                    key={slot.start}
                                                    type="button"
                                                    disabled={booked}
                                                    onClick={() =>
                                                        handleToggleSlot(
                                                            slot.index,
                                                        )
                                                    }
                                                    className={`flex items-center justify-between rounded-xl border px-3.5 py-3 text-left transition ${
                                                        booked
                                                            ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400'
                                                            : isSelected
                                                              ? 'border-emerald-600 bg-emerald-500 text-white shadow-sm shadow-emerald-500/20'
                                                              : 'border-emerald-200/80 bg-emerald-50/40 text-slate-800 hover:border-emerald-400 hover:bg-emerald-50'
                                                    }`}
                                                >
                                                    <div>
                                                        <p className="text-xs font-bold sm:text-sm">
                                                            {slot.start} -{' '}
                                                            {slot.end}
                                                        </p>
                                                        <p
                                                            className={`text-[11px] font-medium ${
                                                                booked
                                                                    ? 'text-slate-400'
                                                                    : isSelected
                                                                      ? 'text-emerald-50'
                                                                      : 'text-emerald-700'
                                                            }`}
                                                        >
                                                            {booked
                                                                ? 'Sudah Dibooking'
                                                                : isSelected
                                                                  ? 'Terpilih'
                                                                  : 'Tersedia'}
                                                        </p>
                                                    </div>

                                                    {booked ? (
                                                        <Lock className="h-4 w-4 shrink-0 text-slate-400" />
                                                    ) : isSelected ? (
                                                        <CheckCircle2 className="h-4 w-4 shrink-0 text-white" />
                                                    ) : (
                                                        <Clock className="h-4 w-4 shrink-0 text-emerald-500" />
                                                    )}
                                                </button>
                                            );
                                        })}
                                    </div>
                                    <p className="mt-3 text-xs text-slate-500">
                                        Tip: Klik beberapa jam yang berurutan
                                        untuk memesan lebih dari 1 jam sekaligus.
                                    </p>
                                </div>
                            </div>

                            {/* Right: WhatsApp Booking Form */}
                            <div
                                className="lg:col-span-5"
                                data-aos="fade-up"
                                data-aos-delay="160"
                            >
                                <form
                                    onSubmit={handleWhatsAppBooking}
                                    className="sticky top-24 rounded-2xl border border-slate-200 bg-slate-50/60 p-5 shadow-sm sm:p-6"
                                >
                                    <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                                        <div>
                                            <h3 className="text-lg font-bold text-slate-900">
                                                Formulir Booking WhatsApp
                                            </h3>
                                            <p className="mt-0.5 text-xs text-slate-500">
                                                {user
                                                    ? 'Data akun Anda terisi otomatis.'
                                                    : 'Bisa booking langsung tanpa login.'}
                                            </p>
                                        </div>
                                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                                            <MessageCircle className="h-5 w-5" />
                                        </div>
                                    </div>

                                    <div className="mt-5 space-y-4">
                                        <div>
                                            <label
                                                htmlFor="customer-name"
                                                className="block text-sm font-semibold text-slate-700"
                                            >
                                                Nama Pemesan
                                            </label>
                                            <input
                                                id="customer-name"
                                                type="text"
                                                value={customerName}
                                                onChange={(e) => {
                                                    setCustomerName(
                                                        e.target.value,
                                                    );
                                                    setFormError('');
                                                }}
                                                placeholder="Masukkan nama Anda / nama tim"
                                                className="mt-1.5 w-full rounded-xl border-slate-200 bg-white text-sm text-slate-900 shadow-sm focus:border-emerald-500 focus:ring-emerald-500"
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="customer-whatsapp"
                                                className="block text-sm font-semibold text-slate-700"
                                            >
                                                Nomor WhatsApp
                                            </label>
                                            <input
                                                id="customer-whatsapp"
                                                type="tel"
                                                value={customerWhatsapp}
                                                onChange={(e) => {
                                                    setCustomerWhatsapp(
                                                        e.target.value,
                                                    );
                                                    setFormError('');
                                                }}
                                                placeholder="Contoh: 081234567890"
                                                className="mt-1.5 w-full rounded-xl border-slate-200 bg-white text-sm text-slate-900 shadow-sm focus:border-emerald-500 focus:ring-emerald-500"
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="booking-notes"
                                                className="block text-sm font-semibold text-slate-700"
                                            >
                                                Catatan Tambahan{' '}
                                                <span className="font-normal text-slate-400">
                                                    (opsional)
                                                </span>
                                            </label>
                                            <textarea
                                                id="booking-notes"
                                                rows={2}
                                                value={notes}
                                                onChange={(e) =>
                                                    setNotes(e.target.value)
                                                }
                                                placeholder="Misal: sekalian sewa bola / 2 raket padel"
                                                className="mt-1.5 w-full rounded-xl border-slate-200 bg-white text-sm text-slate-900 shadow-sm focus:border-emerald-500 focus:ring-emerald-500"
                                            />
                                        </div>

                                        {/* Summary Box */}
                                        <div className="rounded-xl border border-slate-200 bg-white p-4">
                                            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                                                Ringkasan Pesanan
                                            </p>
                                            <dl className="mt-3 space-y-2 text-sm">
                                                <div className="flex justify-between gap-2">
                                                    <dt className="text-slate-500">
                                                        Lapangan
                                                    </dt>
                                                    <dd className="text-right font-semibold text-slate-900">
                                                        {selectedCourt?.name ??
                                                            '-'}
                                                    </dd>
                                                </div>
                                                <div className="flex justify-between gap-2">
                                                    <dt className="text-slate-500">
                                                        Tanggal
                                                    </dt>
                                                    <dd className="font-semibold text-slate-900">
                                                        {formatDisplayDate(
                                                            bookingDate,
                                                        )}
                                                    </dd>
                                                </div>
                                                <div className="flex justify-between gap-2">
                                                    <dt className="text-slate-500">
                                                        Jam Bermain
                                                    </dt>
                                                    <dd className="font-semibold text-emerald-700">
                                                        {selectedTimeRange
                                                            ? `${selectedTimeRange.label} (${selectedTimeRange.hours} jam)`
                                                            : 'Belum dipilih'}
                                                    </dd>
                                                </div>
                                                <div className="flex items-center justify-between border-t border-slate-100 pt-2.5">
                                                    <dt className="font-semibold text-slate-700">
                                                        Estimasi Total
                                                    </dt>
                                                    <dd className="text-lg font-extrabold text-emerald-600">
                                                        {formatRupiah(
                                                            totalCost,
                                                        )}
                                                    </dd>
                                                </div>
                                            </dl>
                                        </div>

                                        {formError && (
                                            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                                                {formError}
                                            </div>
                                        )}

                                        {bookingSuccess && (
                                            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-800">
                                                <p className="font-semibold">
                                                    {bookingSuccess.message}
                                                </p>
                                                {bookingSuccess.whatsappUrl && (
                                                    <a
                                                        href={
                                                            bookingSuccess.whatsappUrl
                                                        }
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="mt-1.5 inline-flex items-center gap-1 font-bold text-emerald-700 underline decoration-emerald-400 underline-offset-2 hover:text-emerald-900"
                                                    >
                                                        <span>
                                                            Buka WhatsApp Admin
                                                            sekarang
                                                        </span>
                                                        <ArrowRight className="h-3.5 w-3.5" />
                                                    </a>
                                                )}
                                            </div>
                                        )}

                                        <button
                                            type="submit"
                                            disabled={isSubmitting}
                                            className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-emerald-500 px-5 py-3.5 text-sm font-bold text-white shadow-sm shadow-emerald-500/25 transition hover:bg-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            <MessageCircle className="h-5 w-5" />
                                            <span>
                                                {isSubmitting
                                                    ? 'Menyimpan Booking...'
                                                    : 'Booking via WhatsApp'}
                                            </span>
                                        </button>

                                        <p className="text-center text-[11px] text-slate-500">
                                            Anda akan diarahkan ke WhatsApp
                                            Admin GOR (+{adminWhatsapp}) dengan
                                            format pesan otomatis.
                                        </p>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Cara Booking */}
                <section
                    id="cara-booking"
                    className="border-t border-slate-100 bg-slate-50/70 py-14 sm:py-20"
                >
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="text-center" data-aos="fade-up">
                            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                                Mudah &amp; Tanpa Ribet
                            </span>
                            <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                                Cara Booking Lapangan di ABL
                            </h2>
                        </div>

                        <div className="mt-10 grid gap-6 md:grid-cols-3">
                            {[
                                {
                                    step: '01',
                                    icon: Calendar,
                                    title: 'Pilih Lapangan & Tanggal',
                                    desc: 'Filter kategori Futsal, Padel, atau Badminton lalu tentukan tanggal bermain yang diinginkan.',
                                },
                                {
                                    step: '02',
                                    icon: Clock,
                                    title: 'Pilih Slot Jam Tersedia',
                                    desc: 'Cek grid jam secara real-time dan pilih 1 atau beberapa jam berurutan yang masih berstatus Tersedia.',
                                },
                                {
                                    step: '03',
                                    icon: MessageCircle,
                                    title: 'Kirim ke WhatsApp Admin',
                                    desc: 'Klik Booking via WhatsApp, pesan terformat otomatis dan langsung terhubung ke Admin GOR untuk konfirmasi.',
                                },
                            ].map((item, index) => {
                                const Icon = item.icon;
                                return (
                                    <div
                                        key={item.step}
                                        data-aos="fade-up"
                                        data-aos-delay={index * 100}
                                        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                                                <Icon className="h-5 w-5" />
                                            </div>
                                            <span className="text-2xl font-extrabold text-slate-200">
                                                {item.step}
                                            </span>
                                        </div>
                                        <h3 className="mt-4 text-lg font-bold text-slate-900">
                                            {item.title}
                                        </h3>
                                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                            {item.desc}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* Fasilitas Arena */}
                <section id="fasilitas" className="bg-white py-14 sm:py-20">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div
                            className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
                            data-aos="fade-up"
                        >
                            <div>
                                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                                    Kenyamanan Pengunjung
                                </span>
                                <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                                    Fasilitas Pendukung Arena
                                </h2>
                            </div>
                            <div className="inline-flex items-center gap-2 text-sm font-medium text-slate-500">
                                <Users className="h-4 w-4 text-emerald-600" />
                                <span>
                                    Nyaman untuk komunitas, latihan &amp;
                                    turnamen
                                </span>
                            </div>
                        </div>

                        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {FACILITIES.map((facility, index) => {
                                const Icon = facility.icon;
                                return (
                                    <div
                                        key={facility.title}
                                        data-aos="fade-up"
                                        data-aos-delay={(index % 3) * 80}
                                        className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-slate-50/50 p-5 transition hover:border-emerald-200 hover:bg-white hover:shadow-sm"
                                    >
                                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                                            <Icon className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <h3 className="text-base font-bold text-slate-900">
                                                {facility.title}
                                            </h3>
                                            <p className="mt-1 text-sm leading-relaxed text-slate-600">
                                                {facility.desc}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* Footer */}
                <footer className="border-t border-slate-200 bg-slate-50 py-12">
                    <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 md:grid-cols-12 lg:px-8">
                        <div className="md:col-span-5">
                            <ApplicationLogo showText />
                            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-600">
                                Platform reservasi lapangan Futsal, Padel, dan
                                Badminton dengan pengecekan jadwal real-time dan
                                konfirmasi langsung via WhatsApp Admin.
                            </p>
                        </div>

                        <div className="md:col-span-4">
                            <h4 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                                Lokasi &amp; Jam Operasional
                            </h4>
                            <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
                                <li className="flex items-start gap-2">
                                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                                    <span>
                                        Jl. Olahraga Raya No. 88, Surabaya —
                                        Kompleks Arena Sport Center
                                    </span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <Clock className="h-4 w-4 shrink-0 text-emerald-600" />
                                    <span>Setiap Hari: 08:00 – 23:00 WIB</span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <Phone className="h-4 w-4 shrink-0 text-emerald-600" />
                                    <a
                                        href={`https://wa.me/${adminWhatsapp}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="font-semibold text-emerald-700 hover:underline"
                                    >
                                        WhatsApp Admin: +{adminWhatsapp}
                                    </a>
                                </li>
                            </ul>
                        </div>

                        <div className="md:col-span-3">
                            <h4 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                                Navigasi Cepat
                            </h4>
                            <ul className="mt-3 space-y-2 text-sm text-slate-600">
                                {navItems.map((item) => (
                                    <li key={item.href}>
                                        <a
                                            href={item.href}
                                            className="transition hover:text-emerald-600"
                                        >
                                            {item.label}
                                        </a>
                                    </li>
                                ))}
                                <li>
                                    <button
                                        type="button"
                                        onClick={() => setShowOnboarding(true)}
                                        className="font-medium text-emerald-700 underline decoration-emerald-300 underline-offset-4 transition hover:text-emerald-600"
                                    >
                                        Tampilkan Layar Welcome
                                    </button>
                                </li>
                            </ul>
                        </div>
                    </div>

                    <div className="mx-auto mt-10 flex max-w-7xl flex-col items-center justify-between gap-2 border-t border-slate-200 px-4 pt-6 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
                        <span>
                            &copy; {new Date().getFullYear()} ABL (Arena Booking
                            Lapangan). Seluruh hak cipta dilindungi.
                        </span>
                        <button
                            type="button"
                            onClick={() => setShowOnboarding(true)}
                            className="font-medium text-slate-500 underline decoration-slate-300 underline-offset-4 transition hover:text-emerald-600"
                        >
                            Tampilkan Layar Welcome
                        </button>
                    </div>
                </footer>
            </div>
        </>
    );
}
