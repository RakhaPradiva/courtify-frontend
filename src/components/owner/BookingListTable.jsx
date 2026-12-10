import { FiCalendar, FiEye } from "react-icons/fi";
import { EmptyState, Pagination, SkeletonTable } from "../common";
import { getBookingScheduleRange, getBookingStatusDisplay, getPaymentStatusDisplay } from "../../lib/booking";
import { formatDateIndo, formatRupiah, toWibDate } from "../../lib/format";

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
				<p className="text-base-content/80">{formatDateIndo(toWibDate(booking.booking_date))}</p>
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
					<span className="text-base-content/60">-</span>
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

const BookingEmptyState = ({ hasFilters, onResetFilters }) => (
	<EmptyState
		icon={FiCalendar}
		title={hasFilters ? "Booking tidak ditemukan" : "Belum ada booking"}
		description={hasFilters ? "Ubah status atau tanggal main untuk menemukan booking." : "Booking dari pelanggan muncul di sini setelah mereka memesan lapangan."}
		action={
			hasFilters ? (
				<button type="button" className="btn btn-outline btn-sm" onClick={onResetFilters}>
					Reset filter
				</button>
			) : null
		}
	/>
);

const BookingListTable = ({ bookings, meta, loading, hasFilters, page, onPageChange, onOpenDetail, onResetFilters }) => {
	const bookingList = Array.isArray(bookings) ? bookings : [];

	if (loading && bookingList.length === 0) {
		return (
			<section className="card card-border overflow-hidden border-base-300 bg-base-100" aria-label="Daftar Booking">
				<SkeletonTable rows={7} columns={COLUMN_COUNT} label="Memuat daftar booking" />
			</section>
		);
	}

	if (!loading && bookingList.length === 0) {
		return (
			<section className="card card-border border-base-300 bg-base-100" aria-label="Daftar Booking">
				<BookingEmptyState hasFilters={hasFilters} onResetFilters={onResetFilters} />
			</section>
		);
	}

	return (
		<section className="card card-border overflow-hidden border-base-300 bg-base-100" aria-label="Daftar Booking" aria-busy={loading}>
			<p className="border-b border-base-300 px-4 py-2 text-xs text-base-content/60 sm:hidden">Geser tabel ke samping untuk melihat kolom lainnya.</p>
			<div className="overflow-x-auto" role="region" aria-label="Tabel booking, bisa digeser horizontal" tabIndex={0}>
				<table className="table w-full">
					<caption className="sr-only">Daftar Booking masuk beserta status dan jadwal main</caption>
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
				<p className="text-xs text-base-content/60" aria-live="polite">
					{loading ? "Memuat booking…" : `Menampilkan ${bookingList.length} dari ${meta?.total ?? bookingList.length} booking`}
				</p>
				<Pagination currentPage={meta?.current_page ?? page} lastPage={meta?.last_page ?? 1} onPageChange={onPageChange} label="Navigasi halaman booking" />
			</div>
		</section>
	);
};

export default BookingListTable;
