import { Link } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { paymentsApi } from "../../api/payments";
import { bookingsApi } from "../../api/bookings";
import { Alert, LoadingButton } from "../common";
import { BOOKING_STATUS_META, PAYMENT_STATUS_META } from "../../lib/constants";
import { formatRupiah, getRemainingCountdown } from "../../lib/format";
import { loadMidtransSnap } from "../../lib/midtransSnap";

const isSnapPopupVisible = () => {
	const origins = ["https://app.sandbox.midtrans.com/snap/", "https://app.midtrans.com/snap/"];
	return Array.from(document.querySelectorAll("iframe")).some((frame) => {
		const isSnapFrame = origins.some((origin) => frame.src.startsWith(origin));
		const { width, height } = frame.getBoundingClientRect();
		return isSnapFrame && width > 0 && height > 0;
	});
};

const BookingPaymentStatus = ({ booking, onStatusChange }) => {
	const [countdown, setCountdown] = useState(() => getRemainingCountdown(booking.expires_at));
	const [busy, setBusy] = useState("");
	const [message, setMessage] = useState("");
	const [error, setError] = useState("");
	const [transactionCreated, setTransactionCreated] = useState(false);
	const inFlight = useRef(false);
	const cancelDialog = useRef(null);
	const paymentHeading = useRef(null);
	const snapResponseTimeout = useRef(null);
	const code = encodeURIComponent(booking.code);
	const pending = booking.status === "pending";
	const hasTransaction = Boolean(booking.transaction) || transactionCreated;
	const canCancel = pending && booking.payment_status === "unpaid" && !hasTransaction;
	const payable = pending && ["unpaid", "pending"].includes(booking.payment_status) && !countdown.isExpired;
	const showResultActions = booking.payment_status === "paid" || booking.payment_status === "failed" || booking.status === "cancelled" || (pending && countdown.isExpired);
	const status = PAYMENT_STATUS_META[booking.payment_status];

	useEffect(() => {
		if (!pending) return;
		const timer = setInterval(() => setCountdown(getRemainingCountdown(booking.expires_at)), 1000);
		return () => clearInterval(timer);
	}, [pending, booking.expires_at]);

	useEffect(() => () => window.clearTimeout(snapResponseTimeout.current), []);

	const begin = (action) => {
		if (inFlight.current) return false;
		inFlight.current = true;
		setBusy(action);
		setError("");
		setMessage("");
		return true;
	};

	const clearSnapResponseTimeout = () => {
		window.clearTimeout(snapResponseTimeout.current);
		snapResponseTimeout.current = null;
	};

	const finish = () => {
		inFlight.current = false;
		setBusy("");
	};

	const applyStatus = (response) => {
		const detail = response?.data;
		if (detail?.code !== booking.code || !Object.hasOwn(BOOKING_STATUS_META, detail.status) || !Object.hasOwn(PAYMENT_STATUS_META, detail.payment_status)) {
			throw new Error("Respons status booking tidak lengkap.");
		}
		onStatusChange(detail.status, detail.payment_status);
		return detail;
	};

	const sync = async (feedback) => {
		setBusy("sync");
		setError("");
		try {
			const response = await paymentsApi.syncPaymentStatus(code);
			const detail = applyStatus(response);
			if (detail.status !== "pending" || !["unpaid", "pending"].includes(detail.payment_status)) {
				paymentHeading.current?.focus();
			}
			setMessage(
				detail.payment_status === "paid"
					? "Pembayaran terverifikasi."
					: response?.message && response.message !== "OK"
						? response.message
						: feedback || "Status pembayaran diperbarui.",
			);
		} catch (err) {
			setMessage(feedback || "");
			setError(err.message || "Status pembayaran belum bisa diperbarui.");
		} finally {
			finish();
		}
	};

	const cancel = async () => {
		if (!canCancel || !begin("cancel")) return;
		cancelDialog.current.close();
		try {
			const response = await bookingsApi.cancelBooking(code);
			if (response?.data?.status !== "cancelled") throw new Error("Pembatalan belum bisa dikonfirmasi.");
			applyStatus(response);
			paymentHeading.current?.focus();
			setMessage("Booking dibatalkan.");
		} catch (err) {
			setError(err.message || "Booking gagal dibatalkan.");
		} finally {
			finish();
		}
	};

	const pay = async () => {
		if (!payable || getRemainingCountdown(booking.expires_at).isExpired || !begin("pay")) return;
		try {
			const response = await paymentsApi.initiatePayment(code);
			const data = response?.data;
			if (data?.payment_mode !== "midtrans" || typeof data.snap_token !== "string" || !data.snap_token) throw new Error("Respons pembayaran tidak lengkap.");
			setTransactionCreated(true);
			const snap = await loadMidtransSnap();
			if (getRemainingCountdown(booking.expires_at).isExpired) throw new Error("Batas waktu pembayaran telah habis.");
			let handled = false;
			const afterSnap = (feedback) => {
				if (handled) return;
				handled = true;
				clearSnapResponseTimeout();
				void sync(feedback);
			};
			snap.pay(data.snap_token, {
				language: "id",
				onSuccess: () => afterSnap("Pembayaran diterima oleh Midtrans dan menunggu verifikasi server."),
				onPending: () => afterSnap("Pembayaran masih menunggu penyelesaian."),
				onError: () => afterSnap("Midtrans melaporkan pembayaran belum berhasil."),
				onClose: () => afterSnap("Jendela pembayaran ditutup."),
			});
			if (!handled) {
				snapResponseTimeout.current = window.setTimeout(() => {
					if (handled) return;
					if (isSnapPopupVisible()) {
						snapResponseTimeout.current = null;
						return;
					}
					handled = true;
					snapResponseTimeout.current = null;
					setError("Popup pembayaran tidak merespons. Coba buka kembali atau sinkronkan status pembayaran.");
					finish();
				}, 30000);
			}
		} catch (err) {
			clearSnapResponseTimeout();
			setError(err.message || "Pembayaran gagal dimulai.");
			finish();
		}
	};

	return (
		<section className="card card-border min-w-0 border-base-300 bg-base-100" aria-labelledby="booking-payment-heading">
			<div className="card-body gap-4 p-4 sm:p-5">
				<h2 id="booking-payment-heading" ref={paymentHeading} tabIndex={-1} className="text-base font-bold">
					Pembayaran
				</h2>
				<p>
					<span className={`badge ${status?.badgeClass ?? "badge-neutral"}`}>{status?.label ?? "Status tidak diketahui"}</span>
				</p>
				<div className="border-t border-base-300 pt-3">
					<p className="text-sm text-secondary">Total pembayaran</p>
					<p className="text-2xl font-bold text-accent tabular-nums">{formatRupiah(booking.total_price)}</p>
				</div>
				{pending && (
					<div className="rounded-box border border-warning/30 p-3">
						<p role="status" className="text-sm font-semibold">
							{countdown.isExpired ? "Batas waktu pembayaran habis" : "Sisa waktu bayar"}
						</p>
						{!countdown.isExpired && (
							<p role="timer" aria-label="Sisa waktu bayar" className="text-2xl font-bold tabular-nums">
								{countdown.formatted}
							</p>
						)}
					</div>
				)}
				{error && (
					<Alert variant="error" size="sm">
						{error}
					</Alert>
				)}
				{message && (
					<Alert variant="success" size="sm">
						{message}
					</Alert>
				)}
				{showResultActions ? (
					<div className="grid gap-3 sm:grid-cols-2" aria-label="Pilihan setelah pembayaran">
						<Link to="/" className="btn btn-accent w-full">
							Selesai
						</Link>
						<Link to="/transaction-history" className="btn btn-outline w-full">
							Riwayat transaksi
						</Link>
					</div>
				) : (
					<>
						{payable && (
							<LoadingButton
								type="button"
								className="btn btn-accent w-full"
								loading={busy === "pay"}
								loadingText="Memproses pembayaran…"
								disabled={Boolean(busy)}
								onClick={pay}
							>
								{hasTransaction ? "Coba lagi" : "Bayar sekarang"}
							</LoadingButton>
						)}
						{hasTransaction && (
							<LoadingButton
								type="button"
								className="btn btn-outline w-full"
								loading={busy === "sync"}
								loadingText="Menyinkronkan status…"
								disabled={Boolean(busy)}
								onClick={() => {
									if (begin("sync")) void sync();
								}}
							>
								Sinkronkan status pembayaran
							</LoadingButton>
						)}
						{canCancel && (
							<LoadingButton
								type="button"
								className="btn btn-ghost w-full text-error"
								loading={busy === "cancel"}
								loadingText="Membatalkan booking…"
								disabled={Boolean(busy)}
								onClick={() => cancelDialog.current.showModal()}
							>
								Batalkan booking
							</LoadingButton>
						)}
						{pending && hasTransaction && <p className="text-sm text-secondary">Booking tidak bisa dibatalkan setelah pembayaran dimulai.</p>}
					</>
				)}
			</div>
			<dialog ref={cancelDialog} className="modal" aria-labelledby="cancel-booking-heading" aria-describedby="cancel-booking-description">
				<div className="modal-box">
					<h3 id="cancel-booking-heading" className="text-lg font-bold">
						Batalkan booking?
					</h3>
					<form method="dialog" className="modal-action">
						<button className="btn" autoFocus>
							Tidak
						</button>
						<button type="button" className="btn btn-error" onClick={cancel}>
							Ya
						</button>
					</form>
				</div>
			</dialog>
		</section>
	);
};

export default BookingPaymentStatus;
