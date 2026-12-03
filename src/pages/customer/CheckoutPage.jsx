import { useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useBooking } from "../../contexts";
import { bookingsApi } from "../../api/bookings";
import { useMutation } from "../../hooks";
import { storeBookingSchema } from "../../lib/schemas/booking.schema";
import { BookingDetails, SelectedSlots, BookingNotes, PaymentSummary } from "../../components/booking";

const CheckoutPage = () => {
	const { courtId } = useParams();
	const navigate = useNavigate();
	const {
		courtId: draftCourtId,
		hasSelection,
		venueId,
		venueName,
		venueAddress,
		courtName,
		courtSurface,
		courtIsIndoor,
		date,
		selectedSlots,
		selectedSlotIds,
		slotCount,
		totalPrice,
		resetDraft,
	} = useBooking();
	const { run, loading } = useMutation(bookingsApi.createBooking);
	const submitting = useRef(false);
	const [error, setError] = useState("");
	const [blocked, setBlocked] = useState(false);
	const hasMatchingDraft = hasSelection && String(draftCourtId) === courtId;
	const venuePath = hasMatchingDraft && venueId != null ? `/venues/${venueId}` : "/venues";

	const handleSubmit = async (event) => {
		event.preventDefault();
		if (submitting.current || blocked || !hasMatchingDraft) return;
		setError("");
		const notes = new FormData(event.currentTarget).get("notes");
		const payload = storeBookingSchema.safeParse({ court_id: draftCourtId, slot_ids: selectedSlotIds, notes });
		if (!payload.success) {
			setError(payload.error.issues[0].message);
			return;
		}
		submitting.current = true;
		try {
			const result = await run(payload.data);
			if (!result.ok) {
				const { status, message, errors } = result.error;
				const uncertain = !status || status >= 500;
				const fieldMessage =
					status === 422
						? Object.values(errors ?? {})
								.flat()
								.find((item) => typeof item === "string" && item.trim())
						: null;
				setBlocked(uncertain);
				setError(uncertain ? `${message} Status booking belum dapat dipastikan. Jangan kirim ulang.` : fieldMessage || message);
				return;
			}
			if (
				typeof result.data?.code !== "string" ||
				!result.data.code ||
				result.data.status !== "pending" ||
				result.data.total_price == null ||
				!Number.isFinite(Number(result.data.total_price))
			) {
				setBlocked(true);
				setError("Respons booking tidak lengkap. Status booking belum dapat dipastikan. Jangan kirim ulang.");
				return;
			}
			resetDraft();
			navigate(`/bookings/${encodeURIComponent(result.data.code)}`, { replace: true });
		} finally {
			submitting.current = false;
		}
	};

	return (
		<section className="mx-auto w-full max-w-7xl px-4 pb-12 pt-4 sm:px-8 lg:px-12" aria-labelledby="checkout-heading">
			<nav className="breadcrumbs mb-2 text-sm text-secondary" aria-label="Jejak navigasi">
				<ul>
					<li>
						<Link to="/">Beranda</Link>
					</li>
					<li>
						<Link to="/venues">Cari Venue</Link>
					</li>
					{hasMatchingDraft && venueId != null && (
						<li className="min-w-0">
							<Link to={venuePath} className="truncate">
								{venueName}
							</Link>
						</li>
					)}
					<li>
						<span aria-current="page" className="font-semibold text-base-content">
							Checkout
						</span>
					</li>
				</ul>
			</nav>

			<header className="mb-6 space-y-1">
				<h1 id="checkout-heading" className="text-2xl font-bold sm:text-3xl">
					Checkout Booking
				</h1>
				<p className="text-sm text-secondary">Periksa detail pesanan sebelum mengonfirmasi booking.</p>
			</header>

			<form onSubmit={handleSubmit} className="grid items-start gap-5 lg:grid-cols-3" aria-busy={loading}>
				{hasMatchingDraft ? (
					<>
						<div className="min-w-0 space-y-5 lg:col-span-2">
							<BookingDetails venueName={venueName} venueAddress={venueAddress} courtName={courtName} courtSurface={courtSurface} courtIsIndoor={courtIsIndoor} date={date} />
							<SelectedSlots slots={selectedSlots} venuePath={venuePath} />
							<BookingNotes key={courtId} />
						</div>
						<PaymentSummary slotCount={slotCount} totalPrice={totalPrice} loading={loading} error={error} blocked={blocked} />
					</>
				) : (
					<div className="card card-border border-base-300 bg-base-100 lg:col-span-2">
						<div className="card-body">
							<h2 className="card-title">Belum ada jadwal terpilih</h2>
							<p className="text-secondary">Pilih jadwal bermain di halaman venue untuk memulai booking.</p>
							<div className="card-actions mt-2">
								<Link to="/venues" className="btn btn-accent">
									Cari Venue
								</Link>
							</div>
						</div>
					</div>
				)}
			</form>
		</section>
	);
};

export default CheckoutPage;
