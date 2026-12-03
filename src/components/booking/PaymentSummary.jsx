import { BOOKING_RULES } from "../../lib/constants";
import { formatRupiah } from "../../lib/format";

const PaymentSummary = ({ slotCount, totalPrice, loading, error, blocked }) => (
	<section className="card card-border min-w-0 border-base-300 bg-base-100" aria-labelledby="payment-summary-heading">
		<div className="card-body gap-4 p-4 sm:p-5">
			<h2 id="payment-summary-heading" className="text-base font-bold">
				Ringkasan Pembayaran
			</h2>
			<dl className="space-y-3">
				<div className="flex justify-between gap-2 text-sm">
					<dt className="text-secondary">Durasi bermain</dt>
					<dd className="font-semibold">{slotCount} jam</dd>
				</div>
				<div className="border-t border-base-300 pt-3">
					<dt className="text-sm font-semibold">Total pembayaran</dt>
					<dd className="mt-1 text-2xl font-bold text-accent tabular-nums">{formatRupiah(totalPrice)}</dd>
				</div>
			</dl>
			{error && (
				<p role="alert" className="text-sm text-error">
					{error}
				</p>
			)}
			<button type="submit" className="btn btn-accent w-full" disabled={loading || blocked}>
				{loading && <span className="loading loading-spinner loading-sm" aria-hidden="true" />}
				{loading ? "Memproses booking..." : "Konfirmasi Booking"}
			</button>
			<p className="text-sm text-secondary">Setelah dikonfirmasi, slot ditahan selama {BOOKING_RULES.LOCK_MINUTES} menit untuk menyelesaikan pembayaran.</p>
		</div>
	</section>
);

export default PaymentSummary;
