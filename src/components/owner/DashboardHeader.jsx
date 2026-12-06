import { useAuth } from "../../contexts/AuthContext";
import { formatDateIndo } from "../../lib/format";

const getTimeGreeting = () => {
	const hour = new Date().getHours();
	if (hour < 10) return "Selamat Pagi";
	if (hour < 15) return "Selamat Siang";
	if (hour < 18) return "Selamat Sore";
	return "Selamat Malam";
};

export const DashboardHeader = () => {
	const { user } = useAuth();
	const displayName = user?.name || "Akun";
	const today = formatDateIndo(new Date(), { day: "numeric", month: "short", year: "numeric" });

	return (
		<header className="space-y-1">
			<p className="text-xs font-medium text-base-content/55">Dashboard</p>
			<h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-base-content">
				{getTimeGreeting()}, {displayName}
			</h1>
			<p className="text-sm text-base-content/60">Ringkasan operasional · {today}</p>
		</header>
	);
};

export default DashboardHeader;
