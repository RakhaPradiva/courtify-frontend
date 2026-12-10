import { Skeleton } from "../common";

const SUMMARY_CARDS = [
	{ key: "total", label: "Total akun terdaftar", valueClass: "text-base-content", borderClass: "border-base-300" },
	{ key: "owner_active", label: "Owner aktif", valueClass: "text-success", borderClass: "border-success/40" },
	{ key: "suspended", label: "Akun ditangguhkan", valueClass: "text-warning", borderClass: "border-warning/40" },
];

const AccountSummary = ({ summary, loading }) => (
	<section aria-label="Ringkasan akun" aria-busy={loading} className="grid grid-cols-1 gap-4 sm:grid-cols-3">
		{SUMMARY_CARDS.map(({ key, label, valueClass, borderClass }) => (
			<div key={key} className={`card card-border bg-base-100 ${borderClass}`}>
				<div className="card-body gap-2 p-5">
					<p className="text-sm text-secondary">{label}</p>
					{loading ? (
						<Skeleton className="h-9 w-10 rounded-field" />
					) : (
						<p className={`text-3xl font-bold tabular-nums ${valueClass}`}>{summary?.[key] ?? 0}</p>
					)}
				</div>
			</div>
		))}
	</section>
);

export default AccountSummary;