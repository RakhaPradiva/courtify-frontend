import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Alert } from "../../components/common";
import { bookingsApi } from "../../api/bookings";
import { useApi, useMutation } from "../../hooks";
import { BOOKING_STATUS_META } from "../../lib/constants";
import { formatDateIndo, formatRupiah } from "../../lib/format";
import { storeReviewSchema } from "../../lib/schemas/booking.schema";

const TransactionHistoryPage = () => {
	const [page, setPage] = useState(1);
	const [reviewTarget, setReviewTarget] = useState(null);
	const [reviewRating, setReviewRating] = useState(0);
	const [reviewComment, setReviewComment] = useState("");
	const [reviewValidationError, setReviewValidationError] = useState("");
	const [reviewSucceeded, setReviewSucceeded] = useState(false);
	const reviewDialog = useRef(null);
	const { run: submitReview, loading: submittingReview, error: submitReviewError, resetError: resetSubmitReviewError } = useMutation(bookingsApi.submitReview);
	const {
		data: bookings,
		setData: setBookings,
		meta,
		loading,
		error,
		refetch,
	} = useApi(
		async (signal) => {
			const response = await bookingsApi.getMyBookings({ page }, { signal });
			if (!Array.isArray(response?.data) || response.data.some((booking) => !booking || typeof booking.code !== "string" || typeof booking.has_review !== "boolean")) {
				throw new Error("Respons riwayat transaksi tidak valid.");
			}
			return response;
		},
		[page],
	);

	useEffect(() => {
		if (reviewTarget && reviewDialog.current && !reviewDialog.current.open) {
			reviewDialog.current.showModal();
		} else if (!reviewTarget && reviewDialog.current?.open) {
			reviewDialog.current.close();
		}
	}, [reviewTarget]);

	const openReviewDialog = (booking) => {
		setReviewTarget(booking);
		setReviewRating(0);
		setReviewComment("");
		setReviewValidationError("");
		setReviewSucceeded(false);
		resetSubmitReviewError();
	};

	const closeReviewDialog = () => {
		if (submittingReview) return;
		setReviewTarget(null);
		setReviewRating(0);
		setReviewComment("");
		setReviewValidationError("");
		setReviewSucceeded(false);
		resetSubmitReviewError();
	};

	const handleReviewSubmit = async (event) => {
		event.preventDefault();
		if (!reviewTarget || submittingReview) return;

		const payload = storeReviewSchema.safeParse({
			rating: reviewRating,
			comment: reviewComment,
		});
		if (!payload.success) {
			setReviewValidationError(payload.error.issues[0]?.message || "Periksa kembali ulasan Anda.");
			return;
		}

		setReviewValidationError("");
		const result = await submitReview(reviewTarget.code, payload.data);
		if (!result.ok) return;

		setBookings((current) => current?.map((booking) => (booking.code === reviewTarget.code ? { ...booking, status: "completed", has_review: true } : booking)));
		setReviewSucceeded(true);
	};

	return (
		<section className="mx-auto w-full max-w-7xl px-4 pb-12 pt-4 sm:px-8 lg:px-12" aria-labelledby="transaction-history-heading">
			<nav className="breadcrumbs mb-2 text-sm text-secondary" aria-label="Jejak navigasi">
				<ul>
					<li>
						<Link to="/">Beranda</Link>
					</li>
					<li>
						<span aria-current="page" className="font-semibold text-base-content">
							Riwayat Transaksi
						</span>
					</li>
				</ul>
			</nav>
			<header className="mb-6 space-y-1">
				<h1 id="transaction-history-heading" className="text-2xl font-bold sm:text-3xl">
					Riwayat Transaksi
				</h1>
			</header>

			{loading ? (
				<div className="space-y-3" role="status" aria-busy="true" aria-label="Memuat riwayat transaksi">
					{Array.from({ length: 3 }, (_, index) => (
						<div key={index} className="skeleton h-32" />
					))}
				</div>
			) : error ? (
				<Alert className="items-start alert-error">
					<div>
						<p>{error.message || "Riwayat transaksi tidak dapat dimuat."}</p>
						<button type="button" className="btn btn-sm mt-2" onClick={refetch}>
							Coba lagi
						</button>
					</div>
				</Alert>
			) : bookings?.length ? (
				<>
					<ul className="space-y-3">
						{bookings.map((booking) => {
							const bookingStatus = BOOKING_STATUS_META[booking.status];
							const bookingDate = typeof booking.booking_date === "string" ? booking.booking_date.slice(0, 10) : "";
							const venueName = booking.court?.venue?.name || "Venue";

							return (
								<li key={booking.code} className="card card-border border-base-300 bg-base-100">
									<div className="card-body gap-3 p-4 sm:p-5">
										<div className="flex flex-wrap items-start justify-between gap-3">
											<div className="min-w-0">
												<p className="text-sm text-secondary">Kode booking</p>
												<p className="break-all font-bold">{booking.code}</p>
												<p className="mt-1 text-sm">
													{venueName} · {booking.court?.name || "Lapangan"}
												</p>
											</div>
											<div className="flex flex-wrap gap-2">
												<span className={`badge ${bookingStatus?.badgeClass ?? "badge-neutral"}`}>{bookingStatus?.label ?? "Status tidak diketahui"}</span>
											</div>
										</div>
										<div className="flex flex-wrap items-end justify-between gap-3 border-t border-base-300 pt-3">
											<dl className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
												<div>
													<dt className="text-secondary">Tanggal bermain</dt>
													<dd className="font-medium">{formatDateIndo(bookingDate, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</dd>
												</div>
												<div>
													<dt className="text-secondary">Total</dt>
													<dd className="font-semibold tabular-nums">{formatRupiah(booking.total_price)}</dd>
												</div>
											</dl>
											{["confirmed", "completed"].includes(booking.status) && booking.payment_status === "paid" && !booking.has_review && (
												<button type="button" className="btn btn-accent btn-sm" onClick={() => openReviewDialog(booking)}>
													Beri Ulasan
												</button>
											)}
										</div>
									</div>
								</li>
							);
						})}
					</ul>
					{meta?.last_page > 1 && (
						<nav className="mt-5 flex items-center justify-between gap-3" aria-label="Halaman riwayat transaksi">
							<button type="button" className="btn btn-sm" disabled={page <= 1 || loading} onClick={() => setPage((current) => current - 1)}>
								Sebelumnya
							</button>
							<p className="text-sm text-secondary" aria-live="polite">
								Halaman {meta.current_page} dari {meta.last_page}
							</p>
							<button type="button" className="btn btn-sm" disabled={page >= meta.last_page || loading} onClick={() => setPage((current) => current + 1)}>
								Berikutnya
							</button>
						</nav>
					)}
				</>
			) : (
				<div className="rounded-box border border-base-300 bg-base-100 p-6 text-center">
					<h2 className="font-semibold">Belum ada riwayat transaksi</h2>
					<p className="mt-1 text-sm text-secondary">Booking yang Anda buat akan muncul di halaman ini.</p>
					<Link to="/venues" className="btn btn-accent mt-4">
						Cari Venue
					</Link>
				</div>
			)}

			<dialog
				ref={reviewDialog}
				className="modal"
				aria-labelledby="booking-review-heading"
				onClose={closeReviewDialog}
				onCancel={(event) => {
					if (submittingReview) event.preventDefault();
				}}
			>
				<div className="modal-box">
					<h2 id="booking-review-heading" className="text-lg font-bold">
						Beri ulasan
					</h2>
					<p className="mt-1 text-sm text-secondary">
						{reviewTarget?.court?.venue?.name || "Venue"} · {reviewTarget?.court?.name || "Lapangan"}
					</p>
					{reviewSucceeded ? (
						<div className="mt-4 space-y-4">
							<Alert className="alert-success">Ulasan berhasil dikirim.</Alert>
							<div className="modal-action">
								<button type="button" className="btn btn-accent" onClick={closeReviewDialog}>
									Tutup
								</button>
							</div>
						</div>
					) : (
						<form className="mt-4 space-y-4" onSubmit={handleReviewSubmit} noValidate aria-busy={submittingReview}>
							<fieldset className="fieldset">
								<legend className="fieldset-legend">Rating</legend>
								<div className="rating justify-center rating-xl" role="radiogroup" aria-label="Pilih rating">
									{[1, 2, 3, 4, 5].map((rating) => (
										<input
											key={rating}
											type="radio"
											name="review-rating"
											value={rating}
											checked={reviewRating === rating}
											onChange={() => setReviewRating(rating)}
											className="mask mx-3 mask-star-2 bg-orange-400"
											aria-label={`${rating} bintang`}
										/>
									))}
								</div>
							</fieldset>
							<fieldset className="fieldset">
								<legend className="fieldset-legend">Komentar (opsional)</legend>
								<textarea
									id="booking-review-comment"
									className="textarea min-h-28 w-full"
									maxLength={500}
									value={reviewComment}
									onChange={(event) => setReviewComment(event.target.value)}
									placeholder="Ceritakan pengalaman Anda"
								/>
								<p className="text-xs text-secondary">{reviewComment.length}/500 karakter</p>
							</fieldset>
							{reviewValidationError && (
								<p className="text-sm text-error" role="alert">
									{reviewValidationError}
								</p>
							)}
							{submitReviewError && <Alert className="alert-error">{submitReviewError.message || "Ulasan tidak dapat dikirim."}</Alert>}
							<div className="modal-action">
								<button type="button" className="btn" disabled={submittingReview} onClick={closeReviewDialog}>
									Batal
								</button>
								<button type="submit" className="btn btn-accent" disabled={submittingReview}>
									{submittingReview ? "Mengirim..." : "Kirim Ulasan"}
								</button>
							</div>
						</form>
					)}
				</div>
			</dialog>
		</section>
	);
};

export default TransactionHistoryPage;
