import { formatRupiah } from "../../lib/format";
import { Skeleton } from "../common";

const KPIStrip = ({ data, loading = false }) => {
	if (loading) {
		return Array.from({ length: 5 }, (_, index) => (
			<div key={index} className="card card-border border-base-300 bg-base-100" aria-hidden="true">
				<div className="card-body gap-3 p-5">
					<Skeleton className="h-3 w-28 rounded-field" />
					<Skeleton className="h-7 w-24 rounded-field" />
				</div>
			</div>
		));
	}

	const stats = [
		{ label: "Booking hari ini", value: data?.today_bookings ?? 0 },
		{ label: "Pendapatan hari ini", value: formatRupiah(data?.today_revenue) },
		{ label: "Pendapatan bulan ini", value: formatRupiah(data?.month_revenue) },
		{ label: "Tingkat okupansi", value: `${Math.round((Number(data?.occupancy_rate) || 0) * 100)}%` },
		{ label: "Booking menunggu", value: data?.pending_bookings ?? 0, valueClassName: "text-warning" },
	];

	return stats.map(({ label, value, valueClassName = "" }) => (
		<article key={label} className="card card-border border-base-300 bg-base-100">
			<div className="card-body gap-1.5 p-5">
				<h2 className="text-xs font-medium text-base-content/60">{label}</h2>
				<p className={`text-2xl font-bold tracking-tight text-base-content ${valueClassName}`}>{value}</p>
			</div>
		</article>
	));
};

export default KPIStrip;
