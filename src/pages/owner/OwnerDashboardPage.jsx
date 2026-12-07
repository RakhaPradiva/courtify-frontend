import { useApi } from "../../hooks/useApi";
import { ownerApi } from "../../api/owner";
import { Alert } from "../../components/common";
import { DashboardHeader, BookingsTable, KPIStrip, RevenueStats } from "../../components/owner";

const OwnerDashboardPage = () => {
	const { data: dashboard, loading, error, refetch } = useApi((signal) => ownerApi.getDashboard({ signal }));

	return (
		<main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-8 sm:py-8">
			<DashboardHeader />

			{error && (
				<Alert className="alert-error">
					<span>{error.message}</span>
					<button className="btn btn-sm" type="button" onClick={refetch}>
						Coba lagi
					</button>
				</Alert>
			)}

			<section aria-label="Ringkasan statistik" aria-busy={loading} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
				<KPIStrip data={dashboard} loading={loading} />
			</section>

			<section aria-label="Analitik dan rincian pendapatan" className="grid grid-cols-1 gap-6">
				<RevenueStats />
			</section>

			<section aria-label="Daftar booking masuk" className="min-w-0">
				<BookingsTable />
			</section>
		</main>
	);
};

export default OwnerDashboardPage;
