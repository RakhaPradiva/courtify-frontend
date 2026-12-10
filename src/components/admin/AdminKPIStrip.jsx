import { formatThousands } from "../../lib/format";
import { Skeleton } from "../common";

const AdminKPIStrip = ({ accountSummary, pendingApplications, venuesTotal, loadingAccounts, loadingApplications, loadingVenues }) => {
	const stats = [
		{ key: "accounts", label: "Total akun", value: accountSummary?.total, loading: loadingAccounts },
		{ key: "owners", label: "Owner aktif", value: accountSummary?.owner_active, loading: loadingAccounts, valueClassName: "text-success" },
		{ key: "applications", label: "Pengajuan menunggu", value: pendingApplications, loading: loadingApplications, valueClassName: "text-warning" },
		{ key: "venues", label: "Total venue", value: venuesTotal, loading: loadingVenues },
		{ key: "suspended", label: "Akun ditangguhkan", value: accountSummary?.suspended, loading: loadingAccounts, valueClassName: "text-warning" },
	];

	return (
		<section
			aria-label="Ringkasan platform"
			aria-busy={Boolean(loadingAccounts || loadingApplications || loadingVenues)}
			className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
		>
			{stats.map(({ key, label, value, loading, valueClassName = "" }) => (
				<article key={key} className="card card-border border-base-300 bg-base-100">
					<div className="card-body gap-1.5 p-5">
						<h2 className="text-xs font-medium text-base-content/60">{label}</h2>
						{loading ? (
							<Skeleton className="h-7 w-16 rounded-field" />
						) : (
							<p className={`text-2xl font-bold tabular-nums tracking-tight text-base-content ${valueClassName}`}>
								{value === null || value === undefined ? "-" : formatThousands(value)}
							</p>
						)}
					</div>
				</article>
			))}
		</section>
	);
};

export default AdminKPIStrip;
