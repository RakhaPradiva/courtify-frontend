import { FiCalendar, FiEye } from "react-icons/fi";
import { Pagination } from "../common";
import { getBookingScheduleRange, getBookingStatusDisplay, getPaymentStatusDisplay } from "../../lib/booking";
import { formatDateIndo, formatRupiah } from "../../lib/format";

const COLUMN_COUNT = 9;

const BookingRow = ({ booking, onOpenDetail }) => {
	const status = getBookingStatusDisplay(booking.status);
	const payment = getPaymentStatusDisplay(booking.payment_status);
	const schedule = getBookingScheduleRange(booking);
	const notes = booking.notes?.trim();

	return (
		<tr className="border-b border-base-200 transition-colors hover:bg-base-200/40">
			<td className="whitespace-nowrap py-3.5 pl-4 pr-3 font-mono text-xs text-base-content/75 sm:pl-6">{booking.code}</td>
			<td className="px-3 py-3.5 font-semibold text-base-content">{booking.user?.name ?? "Pelanggan"}</td>
			<td className="px-3 py-3.5">
				<p className="font-medium text-base-content">{booking.court?.venue?.name ?? "Venue"}</p>
				<p className="text-xs text-base-content/60">{booking.court?.name ?? "Lapangan"}</p>
			</td>
			<td className="whitespace-nowrap px-3 py-3.5">
				<p className="text-base-content/80">{formatDateIndo(booking.booking_date)}</p>
				<p className="text-xs text-base-content/60">{schedule ?? "Jadwal tidak tersedia"}</p>
			</td>
			<td className="px-3 py-3.5 text-right font-medium tabular-nums text-base-content">{formatRupiah(booking.total_price)}</td>
			<td className="px-3 py-3.5 text-center">
				<span className={`badge badge-sm whitespace-nowrap font-medium ${payment.badgeClass}`}>{payment.label}</span>
			</td>
			<td className="px-3 py-3.5 text-center">
				<span className={`badge badge-sm whitespace-nowrap font-medium ${status.badgeClass}`}>{status.label}</span>
			</td>
			<td className="px-3 py-3.5">
				{notes ? (
					<p className="max-w-48 truncate text-base-content/70" title={notes}>
						{notes}
					</p>
				) : (
					<span className="text-base-content/40">—</span>
				)}
			</td>
			<td className="py-3.5 pl-3 pr-4 text-right sm:pr-6">
				<button
					type="button"
					className="btn btn-ghost btn-xs gap-1 font-semibold text-primary"
					aria-label={`Lihat detail booking ${booking.code}`}
					onClick={() => onOpenDetail(booking)}
				>
					<FiEye className="size-3.5" aria-hidden="true" />
					Detail
				</button>
			</td>
		</tr>
	);
};

const BookingTableSkeleton = () => (
	<div className="overflow-x-auto" role="status" aria-busy="true" aria-label="Memuat daftar booking">
		<table className="table w-full">
			<tbody>
				{Array.from({ length: 7 }, (_, rowIndex) => (
					<tr key={rowIndex} aria-hidden="true">
						{Array.from({ length: COLUMN_COUNT }, (_, cellIndex) => (
							<td key={cellIndex} className="px-3 py-4 first:pl-4 sm:first:pl-6">
								<div className="skeleton h-4 w-24" />
							</td>
						))}
					</tr>
				))}
			</tbody>
		</table>
	</div>
);

const BookingEmptyState = ({ hasFilters, onResetFilters }) => (
	<div className="flex flex-col items-center px-6 py-14 text-center">
		<span className="grid size-12 place-items-center rounded-full bg-primary/10 text-primary">
			<FiCalendar size={22} aria-hidden="true" />
		</span>
		<h2 className="mt-4 text-base font-bold text-base-content">{hasFilters ? "Booking tidak ditemukan" : "Belum ada booking"}</h2>
		<p className="mt-1 max-w-md text-sm text-base-content/60">
			{hasFilters
				? "Coba ubah status atau tanggal main untuk menemukan booking yang dimaksud."
				: "Booking dari pelanggan akan muncul di sini setelah mereka memesan lapangan."}
		</p>
		{hasFilters && (
			<button type="button" className="btn btn-outline btn-sm mt-4" onClick={onResetFilters}>
				Reset filter
			</button>
		)}
	</div>
);

const BookingListTable = ({ bookings, meta, loading, hasFilters, page, onPageChange, onOpenDetail, onResetFilters }) => {
	const bookingList = Array.isArray(bookings) ? bookings : [];

	if (loading && bookingList.length === 0) {
		return (
			<section className="card card-border overflow-hidden border-base-300 bg-base-100" aria-label="Daftar booking">
				<BookingTableSkeleton />
			</section>
		);
	}

	if (!loading && bookingList.length === 0) {
		return (
			<section className="card card-border border-base-300 bg-base-100" aria-label="Daftar booking">
				<BookingEmptyState hasFilters={hasFilters} onResetFilters={onResetFilters} />
			</section>
		);
	}

	return (
		<section className="card card-border overflow-hidden border-base-300 bg-base-100" aria-label="Daftar booking" aria-busy={loading}>
			<p className="border-b border-base-300 px-4 py-2 text-xs text-base-content/50 sm:hidden">Geser tabel ke samping untuk melihat kolom lainnya.</p>
			<div className="overflow-x-auto" role="region" aria-label="Tabel booking, dapat digeser horizontal" tabIndex={0}>
				<table className="table w-full">
					<caption className="sr-only">Daftar booking masuk beserta status dan jadwal main</caption>
					<thead>
						<tr className="border-b border-base-300 text-xs font-semibold text-base-content/60">
							<th scope="col" className="py-3 pl-4 pr-3 text-left font-semibold sm:pl-6">
								Kode booking
							</th>
							<th scope="col" className="px-3 py-3 text-left font-semibold">
								Pelanggan
							</th>
							<th scope="col" className="px-3 py-3 text-left font-semibold">
								Venue &amp; lapangan
							</th>
							<th scope="col" className="px-3 py-3 text-left font-semibold">
								Jadwal main
							</th>
							<th scope="col" className="px-3 py-3 text-right font-semibold">
								Total bayar
							</th>
							<th scope="col" className="px-3 py-3 text-center font-semibold">
								Pembayaran
							</th>
							<th scope="col" className="px-3 py-3 text-center font-semibold">
								Status
							</th>
							<th scope="col" className="px-3 py-3 text-left font-semibold">
								Catatan
							</th>
							<th scope="col" className="py-3 pl-3 pr-4 text-right font-semibold sm:pr-6">
								<span className="sr-only">Aksi</span>
							</th>
						</tr>
					</thead>
					<tbody className="text-xs sm:text-[13px]">
						{bookingList.map((booking) => (
							<BookingRow key={booking.id ?? booking.code} booking={booking} onOpenDetail={onOpenDetail} />
						))}
					</tbody>
				</table>
			</div>

			<div className="flex flex-col gap-3 border-t border-base-300 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
				<p className="text-xs text-base-content/55" aria-live="polite">
					{loading ? "Memuat booking…" : `Menampilkan ${bookingList.length} dari ${meta?.total ?? bookingList.length} booking`}
				</p>
				<Pagination currentPage={meta?.current_page ?? page} lastPage={meta?.last_page ?? 1} onPageChange={onPageChange} label="Navigasi halaman booking" />
			</div>
		</section>
	);
};

export default BookingListTable;
