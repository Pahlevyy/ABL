import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage } from '@inertiajs/react';

export default function Dashboard() {
    const user = usePage().props.auth.user;

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-bold leading-tight text-slate-900">
                    Dashboard Akun
                </h2>
            }
        >
            <Head title="Dashboard" />

            <div className="py-10">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                            <div>
                                <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                                    Akun Aktif • Auto-Fill Siap
                                </span>
                                <h3 className="mt-3 text-2xl font-bold text-slate-900">
                                    Halo, {user.name}!
                                </h3>
                                <p className="mt-1 text-sm text-slate-600">
                                    Nomor WhatsApp dan data profil Anda sudah
                                    tersimpan untuk mempercepat proses booking
                                    lapangan.
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-3">
                                <Link
                                    href={route('home')}
                                    className="inline-flex items-center justify-center rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-emerald-500/20 transition hover:bg-emerald-600"
                                >
                                    Cek Jadwal &amp; Booking Sekarang
                                </Link>
                                <Link
                                    href={route('profile.edit')}
                                    className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                                >
                                    Edit Profil
                                </Link>
                            </div>
                        </div>

                        <div className="mt-6 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-3">
                            <div className="rounded-xl bg-slate-50 p-4">
                                <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                                    Nama Pemesan
                                </p>
                                <p className="mt-1 text-sm font-semibold text-slate-900">
                                    {user.name}
                                </p>
                            </div>
                            <div className="rounded-xl bg-slate-50 p-4">
                                <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                                    Email
                                </p>
                                <p className="mt-1 text-sm font-semibold text-slate-900">
                                    {user.email}
                                </p>
                            </div>
                            <div className="rounded-xl bg-slate-50 p-4">
                                <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                                    Nomor WhatsApp
                                </p>
                                <p className="mt-1 text-sm font-semibold text-emerald-700">
                                    {user.whatsapp_number || 'Belum diisi'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
