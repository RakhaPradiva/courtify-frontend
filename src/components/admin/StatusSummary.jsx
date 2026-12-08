import { APPLICATION_STATUSES, getApplicationStatusMeta } from "../../lib/constants";

const STATUS_CARDS = [
	{ status: APPLICATION_STATUSES.PENDING, valueClass: "text-warning", borderClass: "border-warning/40" },
	{ status: APPLICATION_STATUSES.APPROVED, valueClass: "text-success", borderClass: "border-success/40" },
	{ status: APPLICATION_STATUSES.REJECTED, valueClass: "text-error", borderClass: "border-error/40" },
];

const StatusSummary = ({ counts, loading }) => (
	<section aria-label="Ringkasan status pengajuan" aria-busy={loading} className="grid grid-cols-1 gap-4 sm:grid-cols-3">
		{STATUS_CARDS.map(({ status, valueClass, borderClass }) => (
			<div key={status} className={`card card-border bg-base-100 ${borderClass}`}>
				<div className="card-body gap-2 p-5">
					<p className="text-sm text-secondary">{getApplicationStatusMeta(status).label}</p>
					{loading ? (
						<div className="skeleton h-9 w-10" aria-hidden="true" />
					) : (
						<p className={`text-3xl font-bold tabular-nums ${valueClass}`}>{counts?.[status] ?? 0}</p>
					)}
				</div>
			</div>
		))}
	</section>
);

export default StatusSummary;