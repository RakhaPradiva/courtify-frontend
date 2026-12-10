import { useBookingRules } from "../../hooks";
import { formatRupiah } from "../../lib/format";
import { Alert, LoadingButton } from "../common";

const PaymentSummary = ({ slotCount, totalPrice, loading, error, blocked }) => {
	const { LOCK_MINUTES } = useBookingRules();

	return (
		<section className="card card-border min-w-0 border-base-300 bg-base-100" aria-labelledby="payment-summary-heading">
			<div className="card-body gap-4 p-4 sm:p-5">
				<h2 id="payment-summary-heading" className="text-base font-bold">
					Ringkasan pembayaran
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
					<Alert variant="error" size="sm">
						{error}
					</Alert>
				)}
				<LoadingButton type="submit" className="btn btn-accent w-full" loading={loading} loadingText="Memproses…" disabled={blocked}>
					Konfirmasi booking
				</LoadingButton>
				<p className="text-sm text-secondary">Setelah dikonfirmasi, slot ditahan {LOCK_MINUTES} menit sampai pembayaran selesai.</p>
			</div>
		</section>
	);
};

export default PaymentSummary;
