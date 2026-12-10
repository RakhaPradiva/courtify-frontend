import { useEffect, useRef } from "react";
import { FiX } from "react-icons/fi";
import { getBookingSlots, getBookingStatusDisplay, getPaymentStatusDisplay } from "../../lib/booking";
import { formatDateIndo, formatDateTimeIndo, formatRupiah, formatTimeShort, toWibDate } from "../../lib/format";

const DetailItem = ({ label, children }) => (
	<div className="space-y-1">
		<dt className="text-xs font-medium text-base-content/60">{label}</dt>
		<dd className="wrap-break-word text-sm font-medium text-base-content">{children}</dd>
	</div>
);

const BookingDetailDialog = ({ booking, onClose }) => {
	const dialogRef = useRef(null);
	const status = getBookingStatusDisplay(booking.status);
	const payment = getPaymentStatusDisplay(booking.payment_status);
	const slots = getBookingSlots(booking);
	const customer = booking.user ?? {};
	const contact = [customer.phone?.trim(), customer.email?.trim()].filter(Boolean).join(" · ");
	const isAwaitingPayment = booking.status === "pending" && booking.expires_at;

	useEffect(() => {
		const dialog = dialogRef.current;
		if (dialog && !dialog.open) dialog.showModal();
	}, []);

	return (
		<dialog
			ref={dialogRef}
			className="modal"
			aria-labelledby="booking-detail-title"
			onClose={onClose}
			onClick={(event) => {
				if (event.target === dialogRef.current) dialogRef.current.close();
			}}
		>
			<div className="modal-box max-h-[90vh] w-full max-w-2xl overflow-y-auto p-0">
				<header className="flex items-start justify-between gap-4 border-b border-base-300 px-5 py-4 sm:px-6">
					<div className="min-w-0">
						<p className="text-xs font-medium text-base-content/60">Detail booking</p>
						<h2 id="booking-detail-title" className="mt-0.5 wrap-break-word font-mono text-lg font-bold">
							{booking.code}
						</h2>
					</div>
					<button type="button" className="btn btn-ghost btn-sm btn-square shrink-0" aria-label="Tutup dialog" onClick={() => dialogRef.current?.close()}>
						<FiX aria-hidden="true" />
					</button>
				</header>

				<div className="space-y-6 px-5 py-5 sm:px-6">
					<div className="flex flex-wrap items-center gap-2">
						<span className={`badge badge-soft font-medium ${status.badgeClass}`}>{status.label}</span>
						<span className={`badge badge-soft font-medium ${payment.badgeClass}`}>{payment.label}</span>
						{isAwaitingPayment && (
							<span className="text-xs text-base-content/60">Batas bayar {formatDateTimeIndo(booking.expires_at)}</span>
						)}
					</div>

					<dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
						<DetailItem label="Pelanggan">{customer.name?.trim() || "Pelanggan"}</DetailItem>
						<DetailItem label="Kontak pelanggan">{contact || "Belum tersedia"}</DetailItem>
						<DetailItem label="Venue">{booking.court?.venue?.name ?? "Venue"}</DetailItem>
						<DetailItem label="Lapangan">{booking.court?.name ?? "Lapangan"}</DetailItem>
						<DetailItem label="Tanggal main">{formatDateIndo(toWibDate(booking.booking_date))}</DetailItem>
						<DetailItem label="Total bayar">{formatRupiah(booking.total_price)}</DetailItem>
						<DetailItem label="Dibuat">{formatDateTimeIndo(booking.created_at)}</DetailItem>
					</dl>

					<section aria-labelledby="booking-detail-slots">
						<h3 id="booking-detail-slots" className="text-xs font-medium text-base-content/60">
							Slot main {slots.length > 0 && `(${slots.length} slot)`}
						</h3>
						{slots.length > 0 ? (
							<ul role="list" className="mt-2 flex flex-wrap gap-2">
								{slots.map((slot) => (
									<li key={slot.id}>
										<span className="badge badge-soft badge-neutral font-medium">
											{formatTimeShort(slot.start_time)} – {formatTimeShort(slot.end_time)}
										</span>
									</li>
								))}
							</ul>
						) : (
							<p className="mt-2 text-sm text-base-content/60">Jadwal main tidak tersedia.</p>
						)}
					</section>

					<section aria-labelledby="booking-detail-notes">
						<h3 id="booking-detail-notes" className="text-xs font-medium text-base-content/60">
							Catatan pelanggan
						</h3>
						<p className="mt-1 wrap-break-word whitespace-pre-line text-sm text-base-content/80">{booking.notes?.trim() || "Tidak ada catatan."}</p>
					</section>
				</div>

				<footer className="flex justify-end border-t border-base-300 px-5 py-3 sm:px-6">
					<button type="button" className="btn btn-sm" onClick={() => dialogRef.current?.close()}>
						Tutup
					</button>
				</footer>
			</div>
		</dialog>
	);
};

export default BookingDetailDialog;
