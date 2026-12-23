import InputError from '@/Components/InputError';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, useForm } from '@inertiajs/react';
import {
    CalendarCheck2,
    CheckCircle2,
    Clock,
    Image as ImageIcon,
    MessageCircle,
    Pencil,
    Plus,
    Search,
    Settings,
    ShieldCheck,
    Trophy,
    Upload,
    X,
} from 'lucide-react';
import { useMemo, useState } from 'react';

const STATUS_META = {
    pending: {
        label: 'Pending',
        badge: 'border-amber-200 bg-amber-50 text-amber-700',
    },
    confirmed: {
        label: 'Confirmed',
        badge: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    },
    cancelled: {
        label: 'Cancelled',
        badge: 'border-red-200 bg-red-50 text-red-700',
    },
};

const CATEGORY_LABELS = {
    futsal: 'Futsal',
    padel: 'Padel',
    badminton: 'Badminton',
};

function formatRupiah(amount) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(amount || 0);
}

function formatDate(isoDate) {
    if (!isoDate || !isoDate.includes('-')) return isoDate || '-';
    const [year, month, day] = isoDate.split('-');
    return `${day}/${month}/${year}`;
}

export default function AdminDashboard({
    bookings = [],
    courts = [],
    adminWhatsapp = '',
    siteLogo = '/images/logo-abl.png',
    status = null,
}) {
    const [activeTab, setActiveTab] = useState('bookings');
    const [bookingSearch, setBookingSearch] = useState('');
    const [bookingStatusFilter, setBookingStatusFilter] = useState('all');
    const [updatingBookingId, setUpdatingBookingId] = useState(null);
    const [bookingActionError, setBookingActionError] = useState('');

    // Create Court form
    const createCourtForm = useForm({
        name: '',
        category: 'futsal',
        price_per_hour: '150000',
        description: '',
        is_active: true,
        image: null,
    });

    // Edit Court modal state
    const [editingCourt, setEditingCourt] = useState(null);
    const editCourtForm = useForm({
        name: '',
        category: 'futsal',
        price_per_hour: '',
        description: '',
        is_active: true,
        image: null,
    });

    // Settings form
    const settingsForm = useForm({
        whatsapp_number: adminWhatsapp || '',
        logo: null,
    });
    const [logoPreview, setLogoPreview] = useState(null);

    const stats = useMemo(() => {
        const pendingCount = bookings.filter(
            (b) => b.status === 'pending',
        ).length;
        const confirmedList = bookings.filter((b) => b.status === 'confirmed');
        const confirmedRevenue = confirmedList.reduce(
            (sum, b) => sum + Number(b.total_price || 0),
            0,
        );

        return {
            total: bookings.length,
            pending: pendingCount,
            confirmed: confirmedList.length,
            revenue: confirmedRevenue,
        };
    }, [bookings]);

    const filteredBookings = useMemo(() => {
        const q = bookingSearch.trim().toLowerCase();
        return bookings.filter((booking) => {
            const matchesStatus =
                bookingStatusFilter === 'all' ||
                booking.status === bookingStatusFilter;
            const matchesQuery =
                !q ||
                booking.customer_name?.toLowerCase().includes(q) ||
                booking.customer_whatsapp?.toLowerCase().includes(q) ||
                booking.court_name?.toLowerCase().includes(q);
            return matchesStatus && matchesQuery;
        });
    }, [bookings, bookingSearch, bookingStatusFilter]);

    const handleStatusChange = (bookingId, nextStatus) => {
        setBookingActionError('');
        setUpdatingBookingId(bookingId);

        router.patch(
            route('admin.bookings.status', bookingId),
            { status: nextStatus },
            {
                preserveScroll: true,
                onError: (errors) => {
                    setBookingActionError(
                        errors?.status ||
                            'Gagal mengubah status booking.',
                    );
                },
                onFinish: () => setUpdatingBookingId(null),
            },
        );
    };

    const handleCreateCourt = (e) => {
        e.preventDefault();
        createCourtForm.post(route('admin.courts.store'), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                createCourtForm.reset();
            },
        });
    };

    const openEditModal = (court) => {
        setEditingCourt(court);
        editCourtForm.setData({
            name: court.name || '',
            category: court.category || 'futsal',
            price_per_hour: String(court.price_per_hour || ''),
            description: court.description || '',
            is_active: Boolean(court.is_active),
            image: null,
        });
        editCourtForm.clearErrors();
    };

    const handleUpdateCourt = (e) => {
        e.preventDefault();
        if (!editingCourt) return;

        editCourtForm.post(route('admin.courts.update', editingCourt.id), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setEditingCourt(null);
                editCourtForm.reset();
            },
        });
    };

    const handleUpdateSettings = (e) => {
        e.preventDefault();
        settingsForm.post(route('admin.settings.update'), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                settingsForm.setData('logo', null);
                setLogoPreview(null);
            },
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                        <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                            <ShieldCheck className="h-3.5 w-3.5" />
                            <span>Panel Pengelola Arena (Admin)</span>
                        </div>
                        <h2 className="mt-1.5 text-xl font-bold leading-tight text-slate-900">
                            Manajemen Booking, Lapangan &amp; Pengaturan
                        </h2>
                    </div>
                </div>
            }
        >
            <Head title="Panel Admin" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    {status && (
                        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                            <span>{status}</span>
                        </div>
                    )}

                    {bookingActionError && (
                        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                            {bookingActionError}
                        </div>
                    )}

                    {/* KPI Cards */}
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                Total Booking
                            </p>
                            <p className="mt-2 text-2xl font-extrabold text-slate-900">
                                {stats.total}
                            </p>
                        </div>
                        <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-5 shadow-sm">
                            <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
                                Menunggu Konfirmasi
                            </p>
                            <p className="mt-2 text-2xl font-extrabold text-amber-700">
                                {stats.pending}
                            </p>
                        </div>
                        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5 shadow-sm">
                            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                                Terkonfirmasi
                            </p>
                            <p className="mt-2 text-2xl font-extrabold text-emerald-700">
                                {stats.confirmed}
                            </p>
                        </div>
                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                Estimasi Omzet Confirmed
                            </p>
                            <p className="mt-2 text-2xl font-extrabold text-emerald-600">
                                {formatRupiah(stats.revenue)}
                            </p>
                        </div>
                    </div>

                    {/* Section Tabs */}
                    <div className="inline-flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm">
                        {[
                            {
                                key: 'bookings',
                                label: 'Daftar Booking',
                                icon: CalendarCheck2,
                            },
                            {
                                key: 'courts',
                                label: 'Kelola Lapangan',
                                icon: Trophy,
                            },
                            {
                                key: 'settings',
                                label: 'WhatsApp & Logo Brand',
                                icon: Settings,
                            },
                        ].map((tab) => {
                            const Icon = tab.icon;
                            const active = activeTab === tab.key;
                            return (
                                <button
                                    key={tab.key}
                                    type="button"
                                    onClick={() => setActiveTab(tab.key)}
                                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                                        active
                                            ? 'bg-emerald-500 text-white shadow-sm'
                                            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                                    }`}
                                >
                                    <Icon className="h-4 w-4" />
                                    <span>{tab.label}</span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Tab 1: Bookings */}
                    {activeTab === 'bookings' && (
                        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
                                <div className="relative w-full sm:max-w-xs">
                                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                    <input
                                        type="text"
                                        value={bookingSearch}
                                        onChange={(e) =>
                                            setBookingSearch(e.target.value)
                                        }
                                        placeholder="Cari nama, WA, lapangan..."
                                        className="w-full rounded-xl border-slate-200 bg-slate-50 pl-9 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:ring-emerald-500"
                                    />
                                </div>

                                <div className="flex flex-wrap gap-1.5">
                                    {[
                                        { key: 'all', label: 'Semua' },
                                        { key: 'pending', label: 'Pending' },
                                        {
                                            key: 'confirmed',
                                            label: 'Confirmed',
                                        },
                                        {
                                            key: 'cancelled',
                                            label: 'Cancelled',
                                        },
                                    ].map((filter) => (
                                        <button
                                            key={filter.key}
                                            type="button"
                                            onClick={() =>
                                                setBookingStatusFilter(
                                                    filter.key,
                                                )
                                            }
                                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                                                bookingStatusFilter ===
                                                filter.key
                                                    ? 'bg-slate-900 text-white'
                                                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                                            }`}
                                        >
                                            {filter.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-slate-200 text-sm">
                                    <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                                        <tr>
                                            <th className="px-5 py-3.5">
                                                Jadwal
                                            </th>
                                            <th className="px-5 py-3.5">
                                                Lapangan
                                            </th>
                                            <th className="px-5 py-3.5">
                                                Pemesan
                                            </th>
                                            <th className="px-5 py-3.5">
                                                Total
                                            </th>
                                            <th className="px-5 py-3.5">
                                                Status
                                            </th>
                                            <th className="px-5 py-3.5">
                                                Ubah Status
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 bg-white">
                                        {filteredBookings.length === 0 ? (
                                            <tr>
                                                <td
                                                    colSpan={6}
                                                    className="px-5 py-10 text-center text-sm text-slate-500"
                                                >
                                                    Belum ada data booking yang
                                                    cocok.
                                                </td>
                                            </tr>
                                        ) : (
                                            filteredBookings.map((booking) => {
                                                const meta =
                                                    STATUS_META[
                                                        booking.status
                                                    ] ?? STATUS_META.pending;

                                                return (
                                                    <tr
                                                        key={booking.id}
                                                        className="hover:bg-slate-50/70"
                                                    >
                                                        <td className="whitespace-nowrap px-5 py-4">
                                                            <p className="font-semibold text-slate-900">
                                                                {formatDate(
                                                                    booking.booking_date,
                                                                )}
                                                            </p>
                                                            <p className="inline-flex items-center gap-1 text-xs text-slate-500">
                                                                <Clock className="h-3 w-3" />
                                                                {
                                                                    booking.start_time
                                                                }{' '}
                                                                –{' '}
                                                                {
                                                                    booking.end_time
                                                                }
                                                            </p>
                                                        </td>
                                                        <td className="px-5 py-4">
                                                            <p className="font-semibold text-slate-900">
                                                                {
                                                                    booking.court_name
                                                                }
                                                            </p>
                                                            <p className="text-xs text-slate-500">
                                                                {CATEGORY_LABELS[
                                                                    booking
                                                                        .court_category
                                                                ] ||
                                                                    booking.court_category}
                                                            </p>
                                                        </td>
                                                        <td className="px-5 py-4">
                                                            <p className="font-semibold text-slate-900">
                                                                {
                                                                    booking.customer_name
                                                                }
                                                            </p>
                                                            <p className="text-xs text-emerald-700">
                                                                {
                                                                    booking.customer_whatsapp
                                                                }
                                                            </p>
                                                            {booking.notes && (
                                                                <p className="mt-1 max-w-xs text-xs italic text-slate-500">
                                                                    Catatan:{' '}
                                                                    {
                                                                        booking.notes
                                                                    }
                                                                </p>
                                                            )}
                                                        </td>
                                                        <td className="whitespace-nowrap px-5 py-4 font-bold text-slate-900">
                                                            {formatRupiah(
                                                                booking.total_price,
                                                            )}
                                                        </td>
                                                        <td className="whitespace-nowrap px-5 py-4">
                                                            <span
                                                                className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badge}`}
                                                            >
                                                                {meta.label}
                                                            </span>
                                                        </td>
                                                        <td className="whitespace-nowrap px-5 py-4">
                                                            <select
                                                                value={
                                                                    booking.status
                                                                }
                                                                disabled={
                                                                    updatingBookingId ===
                                                                    booking.id
                                                                }
                                                                onChange={(e) =>
                                                                    handleStatusChange(
                                                                        booking.id,
                                                                        e.target
                                                                            .value,
                                                                    )
                                                                }
                                                                className="rounded-xl border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 focus:border-emerald-500 focus:ring-emerald-500"
                                                            >
                                                                <option value="pending">
                                                                    Pending
                                                                </option>
                                                                <option value="confirmed">
                                                                    Confirmed
                                                                </option>
                                                                <option value="cancelled">
                                                                    Cancelled
                                                                </option>
                                                            </select>
                                                        </td>
                                                    </tr>
                                                );
                                            })
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* Tab 2: Courts */}
                    {activeTab === 'courts' && (
                        <div className="grid gap-6 lg:grid-cols-12">
                            {/* Create Court Form */}
                            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
                                <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
                                    <Plus className="h-5 w-5 text-emerald-600" />
                                    <h3 className="text-lg font-bold text-slate-900">
                                        Tambah Lapangan Baru
                                    </h3>
                                </div>

                                <form
                                    onSubmit={handleCreateCourt}
                                    className="mt-5 space-y-4"
                                >
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700">
                                            Nama Lapangan
                                        </label>
                                        <input
                                            type="text"
                                            value={createCourtForm.data.name}
                                            onChange={(e) =>
                                                createCourtForm.setData(
                                                    'name',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Contoh: Padel Glass Arena 3"
                                            className="mt-1.5 w-full rounded-xl border-slate-200 text-sm focus:border-emerald-500 focus:ring-emerald-500"
                                            required
                                        />
                                        <InputError
                                            message={
                                                createCourtForm.errors.name
                                            }
                                            className="mt-1"
                                        />
                                    </div>

                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div>
                                            <label className="block text-sm font-semibold text-slate-700">
                                                Kategori
                                            </label>
                                            <select
                                                value={
                                                    createCourtForm.data
                                                        .category
                                                }
                                                onChange={(e) =>
                                                    createCourtForm.setData(
                                                        'category',
                                                        e.target.value,
                                                    )
                                                }
                                                className="mt-1.5 w-full rounded-xl border-slate-200 text-sm focus:border-emerald-500 focus:ring-emerald-500"
                                            >
                                                <option value="futsal">
                                                    Futsal
                                                </option>
                                                <option value="padel">
                                                    Padel
                                                </option>
                                                <option value="badminton">
                                                    Badminton
                                                </option>
                                            </select>
                                            <InputError
                                                message={
                                                    createCourtForm.errors
                                                        .category
                                                }
                                                className="mt-1"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-semibold text-slate-700">
                                                Harga / Jam (Rp)
                                            </label>
                                            <input
                                                type="number"
                                                min="1000"
                                                step="1000"
                                                value={
                                                    createCourtForm.data
                                                        .price_per_hour
                                                }
                                                onChange={(e) =>
                                                    createCourtForm.setData(
                                                        'price_per_hour',
                                                        e.target.value,
                                                    )
                                                }
                                                className="mt-1.5 w-full rounded-xl border-slate-200 text-sm focus:border-emerald-500 focus:ring-emerald-500"
                                                required
                                            />
                                            <InputError
                                                message={
                                                    createCourtForm.errors
                                                        .price_per_hour
                                                }
                                                className="mt-1"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700">
                                            Deskripsi Singkat
                                        </label>
                                        <textarea
                                            rows={3}
                                            value={
                                                createCourtForm.data.description
                                            }
                                            onChange={(e) =>
                                                createCourtForm.setData(
                                                    'description',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Jenis lantai, fasilitas indoor/outdoor, dll."
                                            className="mt-1.5 w-full rounded-xl border-slate-200 text-sm focus:border-emerald-500 focus:ring-emerald-500"
                                        />
                                        <InputError
                                            message={
                                                createCourtForm.errors
                                                    .description
                                            }
                                            className="mt-1"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700">
                                            Upload Foto Lapangan (JPG/PNG/WebP,
                                            maks. 2MB)
                                        </label>
                                        <input
                                            type="file"
                                            accept=".jpg,.jpeg,.png,.webp"
                                            onChange={(e) =>
                                                createCourtForm.setData(
                                                    'image',
                                                    e.target.files?.[0] ?? null,
                                                )
                                            }
                                            className="mt-1.5 block w-full text-xs text-slate-600 file:mr-3 file:rounded-xl file:border-0 file:bg-emerald-50 file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-emerald-700 hover:file:bg-emerald-100"
                                        />
                                        <InputError
                                            message={
                                                createCourtForm.errors.image
                                            }
                                            className="mt-1"
                                        />
                                    </div>

                                    <label className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            checked={
                                                createCourtForm.data.is_active
                                            }
                                            onChange={(e) =>
                                                createCourtForm.setData(
                                                    'is_active',
                                                    e.target.checked,
                                                )
                                            }
                                            className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                                        />
                                        <span className="text-sm font-medium text-slate-700">
                                            Tampilkan di halaman booking
                                            (Aktif)
                                        </span>
                                    </label>

                                    <button
                                        type="submit"
                                        disabled={createCourtForm.processing}
                                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-600 disabled:opacity-60"
                                    >
                                        <Plus className="h-4 w-4" />
                                        <span>
                                            {createCourtForm.processing
                                                ? 'Menyimpan...'
                                                : 'Simpan Lapangan'}
                                        </span>
                                    </button>
                                </form>
                            </div>

                            {/* Courts List */}
                            <div className="space-y-4 lg:col-span-7">
                                {courts.map((court) => (
                                    <div
                                        key={court.id}
                                        className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
                                    >
                                        <div className="flex items-start gap-4">
                                            <div className="flex h-20 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                                                {court.image_url ? (
                                                    <img
                                                        src={court.image_url}
                                                        alt={court.name}
                                                        className="h-full w-full object-cover"
                                                    />
                                                ) : (
                                                    <ImageIcon className="h-6 w-6 text-slate-400" />
                                                )}
                                            </div>
                                            <div>
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold uppercase text-slate-700">
                                                        {CATEGORY_LABELS[
                                                            court.category
                                                        ] || court.category}
                                                    </span>
                                                    <span
                                                        className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                                                            court.is_active
                                                                ? 'bg-emerald-50 text-emerald-700'
                                                                : 'bg-slate-200 text-slate-600'
                                                        }`}
                                                    >
                                                        {court.is_active
                                                            ? 'Aktif'
                                                            : 'Nonaktif'}
                                                    </span>
                                                </div>
                                                <h4 className="mt-1 text-base font-bold text-slate-900">
                                                    {court.name}
                                                </h4>
                                                <p className="text-sm font-semibold text-emerald-600">
                                                    {formatRupiah(
                                                        court.price_per_hour,
                                                    )}{' '}
                                                    / jam
                                                </p>
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => openEditModal(court)}
                                            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
                                        >
                                            <Pencil className="h-3.5 w-3.5" />
                                            <span>Edit</span>
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Tab 3: WhatsApp Admin & Brand Logo */}
                    {activeTab === 'settings' && (
                        <div className="max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                                    <MessageCircle className="h-5 w-5" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-slate-900">
                                        Pengaturan WhatsApp Admin &amp; Logo
                                        Brand
                                    </h3>
                                    <p className="text-xs text-slate-500">
                                        Upload logo langsung dari komputer ke{' '}
                                        <code>public/images/branding/</code>{' '}
                                        (kompatibel shared hosting).
                                    </p>
                                </div>
                            </div>

                            <form
                                onSubmit={handleUpdateSettings}
                                className="mt-6 space-y-5"
                            >
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700">
                                        Nomor WhatsApp Admin Tujuan Booking
                                    </label>
                                    <input
                                        type="tel"
                                        value={
                                            settingsForm.data.whatsapp_number
                                        }
                                        onChange={(e) =>
                                            settingsForm.setData(
                                                'whatsapp_number',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="6281234567890"
                                        className="mt-1.5 w-full rounded-xl border-slate-200 text-sm focus:border-emerald-500 focus:ring-emerald-500"
                                        required
                                    />
                                    <p className="mt-1 text-xs text-slate-500">
                                        Gunakan awalan 62 atau 08. Nomor ini
                                        otomatis dipakai untuk link{' '}
                                        <code>wa.me</code> saat user melakukan
                                        booking.
                                    </p>
                                    <InputError
                                        message={
                                            settingsForm.errors.whatsapp_number
                                        }
                                        className="mt-1"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-slate-700">
                                        Logo Brand Saat Ini
                                    </label>
                                    <div className="mt-2 flex items-center gap-4">
                                        <div className="flex h-20 w-24 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-2">
                                            <img
                                                src={logoPreview || siteLogo}
                                                alt="Logo Brand ABL"
                                                className="max-h-full max-w-full object-contain"
                                            />
                                        </div>
                                        <div className="flex-1">
                                            <input
                                                type="file"
                                                accept=".jpg,.jpeg,.png,.webp"
                                                onChange={(e) => {
                                                    const file =
                                                        e.target.files?.[0] ??
                                                        null;
                                                    settingsForm.setData(
                                                        'logo',
                                                        file,
                                                    );
                                                    setLogoPreview(
                                                        file
                                                            ? URL.createObjectURL(
                                                                  file,
                                                              )
                                                            : null,
                                                    );
                                                }}
                                                className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-xl file:border-0 file:bg-emerald-50 file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-emerald-700 hover:file:bg-emerald-100"
                                            />
                                            <p className="mt-1.5 text-xs text-slate-500">
                                                Format: JPG, JPEG, PNG, atau
                                                WebP (maksimal 2 MB).
                                            </p>
                                            <InputError
                                                message={
                                                    settingsForm.errors.logo
                                                }
                                                className="mt-1"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={settingsForm.processing}
                                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-600 disabled:opacity-60"
                                >
                                    <Upload className="h-4 w-4" />
                                    <span>
                                        {settingsForm.processing
                                            ? 'Menyimpan...'
                                            : 'Simpan Pengaturan'}
                                    </span>
                                </button>
                            </form>
                        </div>
                    )}
                </div>
            </div>

            {/* Edit Court Modal */}
            {editingCourt && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                            <h3 className="text-lg font-bold text-slate-900">
                                Edit Lapangan: {editingCourt.name}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setEditingCourt(null)}
                                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form
                            onSubmit={handleUpdateCourt}
                            className="mt-5 space-y-4"
                        >
                            <div>
                                <label className="block text-sm font-semibold text-slate-700">
                                    Nama Lapangan
                                </label>
                                <input
                                    type="text"
                                    value={editCourtForm.data.name}
                                    onChange={(e) =>
                                        editCourtForm.setData(
                                            'name',
                                            e.target.value,
                                        )
                                    }
                                    className="mt-1.5 w-full rounded-xl border-slate-200 text-sm focus:border-emerald-500 focus:ring-emerald-500"
                                    required
                                />
                                <InputError
                                    message={editCourtForm.errors.name}
                                    className="mt-1"
                                />
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700">
                                        Kategori
                                    </label>
                                    <select
                                        value={editCourtForm.data.category}
                                        onChange={(e) =>
                                            editCourtForm.setData(
                                                'category',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1.5 w-full rounded-xl border-slate-200 text-sm focus:border-emerald-500 focus:ring-emerald-500"
                                    >
                                        <option value="futsal">Futsal</option>
                                        <option value="padel">Padel</option>
                                        <option value="badminton">
                                            Badminton
                                        </option>
                                    </select>
                                    <InputError
                                        message={editCourtForm.errors.category}
                                        className="mt-1"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-slate-700">
                                        Harga / Jam (Rp)
                                    </label>
                                    <input
                                        type="number"
                                        min="1000"
                                        step="1000"
                                        value={
                                            editCourtForm.data.price_per_hour
                                        }
                                        onChange={(e) =>
                                            editCourtForm.setData(
                                                'price_per_hour',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1.5 w-full rounded-xl border-slate-200 text-sm focus:border-emerald-500 focus:ring-emerald-500"
                                        required
                                    />
                                    <InputError
                                        message={
                                            editCourtForm.errors.price_per_hour
                                        }
                                        className="mt-1"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700">
                                    Deskripsi
                                </label>
                                <textarea
                                    rows={3}
                                    value={editCourtForm.data.description}
                                    onChange={(e) =>
                                        editCourtForm.setData(
                                            'description',
                                            e.target.value,
                                        )
                                    }
                                    className="mt-1.5 w-full rounded-xl border-slate-200 text-sm focus:border-emerald-500 focus:ring-emerald-500"
                                />
                                <InputError
                                    message={editCourtForm.errors.description}
                                    className="mt-1"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700">
                                    Ganti Foto Lapangan (Opsional)
                                </label>
                                <input
                                    type="file"
                                    accept=".jpg,.jpeg,.png,.webp"
                                    onChange={(e) =>
                                        editCourtForm.setData(
                                            'image',
                                            e.target.files?.[0] ?? null,
                                        )
                                    }
                                    className="mt-1.5 block w-full text-xs text-slate-600 file:mr-3 file:rounded-xl file:border-0 file:bg-emerald-50 file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-emerald-700 hover:file:bg-emerald-100"
                                />
                                <InputError
                                    message={editCourtForm.errors.image}
                                    className="mt-1"
                                />
                            </div>

                            <label className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={editCourtForm.data.is_active}
                                    onChange={(e) =>
                                        editCourtForm.setData(
                                            'is_active',
                                            e.target.checked,
                                        )
                                    }
                                    className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                                />
                                <span className="text-sm font-medium text-slate-700">
                                    Lapangan Aktif
                                </span>
                            </label>

                            <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setEditingCourt(null)}
                                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={editCourtForm.processing}
                                    className="rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-600 disabled:opacity-60"
                                >
                                    {editCourtForm.processing
                                        ? 'Menyimpan...'
                                        : 'Simpan Perubahan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
