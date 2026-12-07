import { useState } from "react";
import { ownerApi } from "../../api/owner";
import { useApi } from "../../hooks/useApi";
import { Alert } from "../common";
import { BOOKING_STATUS_META } from "../../lib/constants";
import { formatDateIndo, formatRupiah, formatSlotRange } from "../../lib/format";

const MAX_VISIBLE_BOOKINGS = 5;

const getToday = () => {
	const today = new Date();
	const month = String(today.getMonth() + 1).padStart(2, "0");
	const day = String(today.getDate()).padStart(2, "0");
	return `${today.getFullYear()}-${month}-${day}`;
};

const getBookingStatus = (status) => {
	const statusMeta = BOOKING_STATUS_META[status];
	return {
		label: status === "pending" ? "Menunggu bayar" : status === "confirmed" ? "Dikonfirmasi" : (statusMeta?.label ?? "Tidak diketahui"),
		badgeClass: statusMeta?.badgeClass ?? "badge-soft badge-neutral",
	};
};

const getBookingSchedule = (booking) => {
	const slots = (booking.booking_slots ?? [])
		.map(({ slot }) => slot)
		.filter(Boolean)
		.sort((first, second) => first.start_time.localeCompare(second.start_time));

	if (!slots.length) return "Jadwal tidak tersedia";
	return formatSlotRange(slots[0].start_time, slots.at(-1).end_time, false);
};

const BookingsTable = () => {
	const [filters, setFilters] = useState({ status: "", date: getToday() });
	const { data: bookings, meta, loading, error, refetch } = useApi((signal) => ownerApi.getBookings(filters, { signal }), [filters.status, filters.date]);

	const visibleBookings = (bookings ?? []).slice(0, MAX_VISIBLE_BOOKINGS);
	const dateLabel = formatDateIndo(filters.date, { day: "numeric", month: "short", year: "numeric" });

	return (
		<article className="card card-border border-base-300 bg-base-100">
			<div className="card-body gap-5 p-6">
				<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
					<h2 className="text-base font-bold text-base-content">Daftar booking masuk</h2>

					<div className="flex flex-wrap items-center gap-4">
						<label className="flex items-center gap-2">
							<span className="text-xs font-medium text-base-content/60">Status</span>
							<select
								aria-label="Filter status booking"
								value={filters.status}
								onChange={(event) => setFilters((current) => ({ ...current, status: event.target.value }))}
								className="select select-sm border-base-300 bg-base-100 text-xs font-medium text-base-content focus:border-primary focus:outline-none"
							>
								<option value="">Semua status</option>
								<option value="pending">Menunggu bayar</option>
								<option value="confirmed">Dikonfirmasi</option>
								<option value="completed">Selesai</option>
								<option value="cancelled">Dibatalkan</option>
							</select>
						</label>

						<label className="flex items-center gap-2">
							<span className="text-xs font-medium text-base-content/60">Tgl. main</span>
							<input
								type="date"
								aria-label="Filter tanggal main"
								value={filters.date}
								onChange={(event) => setFilters((current) => ({ ...current, date: event.target.value }))}
								className="input input-sm w-36 border-base-300 bg-base-100 text-xs font-medium text-base-content focus:border-primary focus:outline-none"
							/>
						</label>
					</div>
				</div>

				{error && (
					<Alert className="alert-error">
						<span>{error.message}</span>
						<button type="button" className="btn btn-sm" onClick={refetch}>
							Coba lagi
						</button>
					</Alert>
				)}

				<div className="overflow-x-auto">
					<table className="table w-full">
						<caption className="sr-only">Daftar booking masuk pada {dateLabel}</caption>
						<thead>
							<tr className="border-b border-base-300 text-xs font-semibold text-base-content/60">
								<th className="pl-0 py-3 font-semibold" scope="col">
									Kode booking
								</th>
								<th className="py-3 font-semibold" scope="col">
									Pelanggan
								</th>
								<th className="py-3 font-semibold" scope="col">
									Lapangan
								</th>
								<th className="py-3 font-semibold" scope="col">
									Jadwal (WIB)
								</th>
								<th className="py-3 text-right font-semibold" scope="col">
									Total bayar
								</th>
								<th className="pr-0 py-3 text-center font-semibold" scope="col">
									Status
								</th>
							</tr>
						</thead>
						<tbody className="text-xs sm:text-[13px]">
							{loading ? (
								Array.from({ length: 5 }, (_, index) => (
									<tr key={index} aria-hidden="true">
										{Array.from({ length: 6 }, (_, cellIndex) => (
											<td key={cellIndex} className="py-4">
												<div className="skeleton h-4 w-24" />
											</td>
										))}
									</tr>
								))
							) : visibleBookings.length ? (
								visibleBookings.map((booking) => {
									const status = getBookingStatus(booking.status);
									return (
										<tr key={booking.id ?? booking.code} className="border-b border-base-200 transition-colors hover:bg-base-200/50">
											<td className="pl-0 py-3.5 font-mono text-xs text-base-content/75">{booking.code}</td>
											<td className="py-3.5 font-semibold text-base-content">{booking.user?.name ?? "Pelanggan"}</td>
											<td className="py-3.5 text-base-content/80">{booking.court?.name ?? "Lapangan"}</td>
											<td className="py-3.5 text-base-content/80">{getBookingSchedule(booking)}</td>
											<td className="py-3.5 text-right font-medium text-base-content">{formatRupiah(booking.total_price)}</td>
											<td className="pr-0 py-3.5 text-center">
												<span className={`badge badge-sm font-medium ${status.badgeClass}`}>{status.label}</span>
											</td>
										</tr>
									);
								})
							) : (
								<tr>
									<td colSpan="6" className="py-10 text-center text-sm text-base-content/60">
										Belum ada booking pada tanggal ini.
									</td>
								</tr>
							)}
						</tbody>
					</table>
				</div>

				<p className="text-xs text-base-content/55">
					{loading ? "Memuat booking terbaru…" : `${visibleBookings.length} booking terbaru dari ${meta?.total ?? bookings?.length ?? 0} pada ${dateLabel}`}
				</p>
			</div>
		</article>
	);
};

export default BookingsTable;
