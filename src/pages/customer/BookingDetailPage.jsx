import { Link, useParams } from "react-router-dom";
import { bookingsApi } from "../../api/bookings";
import { useApi } from "../../hooks";
import { ErrorState, Skeleton } from "../../components/common";
import BookingDetails from "../../components/booking/BookingDetails";
import SelectedSlots from "../../components/booking/SelectedSlots";
import BookingPaymentStatus from "../../components/booking/BookingPaymentStatus";
import { BOOKING_STATUS_META } from "../../lib/constants";
import { toWibDate } from "../../lib/format";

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

	if (loading)
		return (
			<div className="grid items-start gap-5 lg:grid-cols-3" role="status" aria-busy="true" aria-label="Memuat detail booking">
				<div className="min-w-0 space-y-5 lg:col-span-2">
					<Skeleton className="h-24 rounded-box" />
					<Skeleton className="h-48 rounded-box" />
					<Skeleton className="h-36 rounded-box" />
				</div>
				<Skeleton className="h-72 rounded-box" />
			</div>
		);
	if (error) {
		return (
			<ErrorState
				error={error}
				onRetry={refetch}
				title={
					error.status === 404 ? "Booking tidak ditemukan" : error.status === 403 ? "Akses ditolak" : undefined
				}
				description={
					error.status === 404
						? "Booking dengan kode ini tidak ada atau sudah dihapus."
						: error.status === 403
							? "Booking ini bukan milik akun yang sedang aktif."
							: undefined
				}
			/>
		);
	}
	if (!booking)
		return (
			<ErrorState
				error={{ status: 500, message: "Detail booking tidak tersedia." }}
				onRetry={refetch}
				title="Detail booking tidak tersedia"
			/>
		);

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
					date={toWibDate(booking.booking_date)}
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
							Detail booking
						</span>
					</li>
				</ul>
			</nav>
			<header className="mb-6 space-y-1">
				<h1 id="booking-detail-heading" className="text-2xl font-bold sm:text-3xl">
					Detail booking
				</h1>
				<p className="text-sm text-secondary">Lihat rincian lapangan dan jadwal yang dipesan.</p>
			</header>
			<BookingDetailContent key={code} code={code} />
		</section>
	);
};

export default BookingDetailPage;
