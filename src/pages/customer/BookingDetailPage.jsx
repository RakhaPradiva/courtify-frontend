import { Link, useParams } from "react-router-dom";
import { bookingsApi } from "../../api/bookings";
import { useApi } from "../../hooks";
import { Alert } from "../../components/common";
import BookingDetails from "../../components/booking/BookingDetails";
import SelectedSlots from "../../components/booking/SelectedSlots";
import BookingPaymentStatus from "../../components/booking/BookingPaymentStatus";
import { BOOKING_STATUS_META } from "../../lib/constants";

const BookingDetailContent = ({ code }) => {
	const {
		data: booking,
		loading,
		error,
		refetch,
		setData,
	} = useApi(
		async (signal) => {
			const response = await bookingsApi.getBookingDetail(encodeURIComponent(code), { signal });
			const detail = response?.data;
			if (
				!detail ||
				detail.code !== code ||
				!detail.court?.venue ||
				typeof detail.booking_date !== "string" ||
				!Array.isArray(detail.slots) ||
				!detail.slots.length ||
				detail.slots.some((slot) => !slot || typeof slot.start_time !== "string" || typeof slot.end_time !== "string")
			) {
				throw new Error("Respons detail booking tidak lengkap.");
			}
			return response;
		},
		[code],
	);

	if (loading) return <div className="skeleton h-48" role="status" aria-label="Memuat detail booking" />;
	if (error) {
		return (
			<Alert className="alert-error items-start">
				<div>
					<p>{error.status === 404 ? "Booking tidak ditemukan." : error.status === 403 ? "Anda tidak memiliki akses ke booking ini." : error.message}</p>
					{error.status !== 403 && error.status !== 404 && (
						<button type="button" className="btn btn-sm mt-2" onClick={refetch}>
							Coba lagi
						</button>
					)}
				</div>
			</Alert>
		);
	}
	if (!booking) return <Alert className="alert-error">Detail booking tidak tersedia.</Alert>;

	const { court, slots } = booking;
	const venue = court.venue;
	const sortedSlots = [...slots].sort((a, b) => a.start_time.localeCompare(b.start_time));
	const status = BOOKING_STATUS_META[booking.status];

	return (
		<div className="grid items-start gap-5 lg:grid-cols-3">
			<div className="min-w-0 space-y-5 lg:col-span-2">
				<div className="rounded-box border border-base-300 bg-base-100 p-4 sm:p-5">
					<p className="text-sm text-secondary">Kode booking</p>
					<p className="mt-1 break-all text-lg font-bold">{booking.code}</p>
					<span className={`badge mt-2 ${status?.badgeClass ?? "badge-neutral"}`}>{status?.label ?? "Status tidak diketahui"}</span>
				</div>
				<BookingDetails
					venueName={venue.name}
					venueAddress={[venue.address?.trim(), venue.city?.trim()].filter(Boolean).join(", ")}
					courtName={court.name}
					courtSurface={court.surface}
					courtIsIndoor={court.is_indoor}
					date={booking.booking_date.slice(0, 10)}
				/>
				<SelectedSlots slots={sortedSlots} />
			</div>
			<BookingPaymentStatus
				booking={booking}
				onStatusChange={(status, paymentStatus) => {
					setData((current) => ({ ...current, status, payment_status: paymentStatus }));
				}}
			/>
		</div>
	);
};

const BookingDetailPage = () => {
	const { code } = useParams();
	return (
		<section className="mx-auto w-full max-w-7xl px-4 pb-12 pt-4 sm:px-8 lg:px-12" aria-labelledby="booking-detail-heading">
			<nav className="breadcrumbs mb-2 text-sm text-secondary" aria-label="Jejak navigasi">
				<ul>
					<li>
						<Link to="/">Beranda</Link>
					</li>
					<li>
						<span aria-current="page" className="font-semibold text-base-content">
							Detail Booking
						</span>
					</li>
				</ul>
			</nav>
			<header className="mb-6 space-y-1">
				<h1 id="booking-detail-heading" className="text-2xl font-bold sm:text-3xl">
					Detail Booking
				</h1>
				<p className="text-sm text-secondary">Lihat rincian lapangan dan jadwal yang Anda pesan.</p>
			</header>
			<BookingDetailContent key={code} code={code} />
		</section>
	);
};

export default BookingDetailPage;
