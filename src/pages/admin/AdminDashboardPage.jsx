import { adminApi } from "../../api";
import { AdminKPIStrip, PendingApplicationsPanel, RecentAccountsPanel, RecentVenuesPanel } from "../../components/admin";
import { useApi } from "../../hooks";
import { formatDateIndo } from "../../lib/format";

const RECENT_ITEM_LIMIT = 5;

const AdminDashboardPage = () => {
	const {
		data: users,
		meta: usersMeta,
		loading: usersLoading,
		error: usersError,
		refetch: refetchUsers,
	} = useApi((signal) => adminApi.getUsers({ page: 1 }, { signal }), []);

	const {
		data: applications,
		meta: applicationsMeta,
		loading: applicationsLoading,
		error: applicationsError,
		refetch: refetchApplications,
	} = useApi((signal) => adminApi.getOwnerApplications({ status: "pending", page: 1 }, { signal }), []);

	const {
		data: venues,
		meta: venuesMeta,
		loading: venuesLoading,
		error: venuesError,
		refetch: refetchVenues,
	} = useApi((signal) => adminApi.getVenues({ page: 1 }, { signal }), []);

	const accountSummary = usersMeta?.account_summary;
	const pendingApplications = applicationsMeta?.status_counts?.pending;
	const venueTotal = venuesMeta?.total;

	const recentAccounts = Array.isArray(users) ? users.slice(0, RECENT_ITEM_LIMIT) : [];
	const recentApplications = Array.isArray(applications) ? applications.slice(0, RECENT_ITEM_LIMIT) : [];
	const recentVenues = Array.isArray(venues) ? venues.slice(0, RECENT_ITEM_LIMIT) : [];

	const today = formatDateIndo(new Date(), { day: "numeric", month: "short", year: "numeric" });

	return (
		<section className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-8 sm:py-8" aria-labelledby="admin-dashboard-heading">
			<header className="space-y-1">
				<p className="text-xs font-medium text-base-content/55">Dashboard</p>
				<h1 id="admin-dashboard-heading" className="text-2xl font-bold tracking-tight text-base-content lg:text-3xl">
					Dashboard Admin
				</h1>
				<p className="text-sm text-base-content/60">Ringkasan platform · {today}</p>
			</header>

			<AdminKPIStrip
				accountSummary={accountSummary}
				pendingApplications={pendingApplications}
				venuesTotal={venueTotal}
				loadingAccounts={usersLoading}
				loadingApplications={applicationsLoading}
				loadingVenues={venuesLoading}
			/>

			<div className="grid items-start gap-6 lg:grid-cols-5">
				<PendingApplicationsPanel
					applications={recentApplications}
					pendingCount={pendingApplications}
					loading={applicationsLoading}
					error={applicationsError}
					onRetry={refetchApplications}
				/>

				<div className="space-y-6 lg:col-span-2">
					<RecentAccountsPanel accounts={recentAccounts} loading={usersLoading} error={usersError} onRetry={refetchUsers} />
					<RecentVenuesPanel venues={recentVenues} loading={venuesLoading} error={venuesError} onRetry={refetchVenues} />
				</div>
			</div>
		</section>
	);
};

export default AdminDashboardPage;
