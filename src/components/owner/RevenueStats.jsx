import { useMemo, useState } from "react";
import { Bar } from "react-chartjs-2";
import { BarElement, CategoryScale, Chart as ChartJS, LinearScale, Tooltip } from "chart.js";
import { ownerApi } from "../../api/owner";
import { Alert } from "../common";
import { useApi } from "../../hooks/useApi";
import { formatDateIndo, formatRupiah } from "../../lib/format";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip);

const toLocalDateInput = (date) => {
	const year = date.getFullYear();
	const month = String(date.getMonth() + 1).padStart(2, "0");
	const day = String(date.getDate()).padStart(2, "0");
	return `${year}-${month}-${day}`;
};

const getInitialRange = () => {
	const today = new Date();
	const from = new Date(today);
	from.setDate(today.getDate() - 4);
	return { from: toLocalDateInput(from), to: toLocalDateInput(today) };
};

const RevenueStats = () => {
	const [initialRange] = useState(getInitialRange);
	const [dateRange, setDateRange] = useState(initialRange);
	const [appliedRange, setAppliedRange] = useState(initialRange);
	const [rangeError, setRangeError] = useState("");
	const { data, loading, error, refetch } = useApi((signal) => ownerApi.getRevenue(appliedRange, { signal }), [appliedRange.from, appliedRange.to]);

	const dailyRevenue = useMemo(() => {
		const rows = new Map((data?.by_day ?? []).map((item) => [item.date, Number(item.total) || 0]));
		const result = [];
		const cursor = new Date(`${appliedRange.from}T00:00:00`);
		const end = new Date(`${appliedRange.to}T00:00:00`);

		while (cursor <= end) {
			const date = toLocalDateInput(cursor);
			result.push({ date, total: rows.get(date) ?? 0 });
			cursor.setDate(cursor.getDate() + 1);
		}

		return result;
	}, [data?.by_day, appliedRange]);

	const chartData = useMemo(
		() => ({
			labels: dailyRevenue.map(({ date }) => formatDateIndo(date, { day: "numeric", month: "short" })),
			datasets: [
				{
					data: dailyRevenue.map(({ total }) => total),
					backgroundColor: "#067647",
					borderRadius: 5,
					maxBarThickness: 54,
				},
			],
		}),
		[dailyRevenue],
	);

	const highestDay = dailyRevenue.reduce((highest, current) => (current.total > (highest?.total ?? -1) ? current : highest), null);

	const applyDateRange = (event) => {
		event.preventDefault();
		if (dateRange.from > dateRange.to) {
			setRangeError("Tanggal mulai harus sebelum atau sama dengan tanggal akhir.");
			return;
		}
		setRangeError("");
		setAppliedRange(dateRange);
	};

	return (
		<article className="card card-border h-full border-base-300 bg-base-100">
			<div className="card-body justify-between gap-6 p-6">
				<div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
					<div>
						<h2 className="text-base font-bold text-base-content">Pendapatan harian</h2>
						<p className="mt-0.5 text-xs text-base-content/55">
							{formatDateIndo(appliedRange.from)} – {formatDateIndo(appliedRange.to)} · Pembayaran terverifikasi
						</p>
					</div>

					<form className="flex flex-wrap items-end gap-2.5" onSubmit={applyDateRange}>
						<label className="flex flex-col gap-1">
							<span className="text-[11px] font-medium text-base-content/60">Dari</span>
							<input
								type="date"
								value={dateRange.from}
								onChange={(event) => setDateRange((current) => ({ ...current, from: event.target.value }))}
								aria-label="Tanggal mulai"
								className="input input-sm w-full border-base-300 bg-base-100 text-xs font-medium text-base-content focus:border-primary focus:outline-none sm:w-36"
							/>
						</label>
						<label className="flex flex-col gap-1">
							<span className="text-[11px] font-medium text-base-content/60">Sampai</span>
							<input
								type="date"
								value={dateRange.to}
								onChange={(event) => setDateRange((current) => ({ ...current, to: event.target.value }))}
								aria-label="Tanggal akhir"
								className="input input-sm w-full border-base-300 bg-base-100 text-xs font-medium text-base-content focus:border-primary focus:outline-none sm:w-36"
							/>
						</label>
						<button type="submit" className="btn btn-primary btn-sm px-4 font-semibold" disabled={loading}>
							Terapkan
						</button>
					</form>
				</div>

				{rangeError && <Alert className="alert-error">{rangeError}</Alert>}
				{error && (
					<Alert className="alert-error">
						<span>{error.message}</span>
						<button className="btn btn-sm" type="button" onClick={refetch} disabled={loading}>
							Coba lagi
						</button>
					</Alert>
				)}

				<div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-start">
					<div className="min-w-0 space-y-4">
						<div>
							<p className="text-xs font-medium text-base-content/55">Total periode</p>
							<p className="mt-0.5 text-2xl font-bold tracking-tight text-base-content" aria-live="polite">
								{loading ? <span className="skeleton inline-block h-7 w-36 align-middle" aria-label="Memuat total pendapatan" /> : formatRupiah(data?.total)}
							</p>
						</div>

						<div className="h-52 w-full sm:h-60" role="img" aria-label="Grafik batang pendapatan harian dalam rentang yang dipilih">
							{loading ? (
								<div className="skeleton h-full w-full" aria-label="Memuat grafik pendapatan" />
							) : dailyRevenue.length ? (
								<Bar
									data={chartData}
									options={{
										maintainAspectRatio: false,
										plugins: {
											legend: { display: false },
											tooltip: { callbacks: { label: (context) => formatRupiah(context.parsed.y) } },
										},
										scales: {
											x: { grid: { display: false }, border: { display: false } },
											y: {
												beginAtZero: true,
												border: { display: false },
												grid: { color: "rgba(148, 163, 184, 0.18)" },
												ticks: {
													callback: (value) => new Intl.NumberFormat("id-ID", { notation: "compact", maximumFractionDigits: 1 }).format(value),
												},
											},
										},
									}}
								/>
							) : (
								<p className="flex h-full items-center justify-center text-sm text-base-content/60" role="status">
									Belum ada pendapatan pada rentang tanggal ini.
								</p>
							)}
						</div>
					</div>

					<div className="min-w-0">
						<div className="overflow-x-auto">
							<table className="table table-sm w-full">
								<caption className="sr-only">Rincian pendapatan harian untuk rentang tanggal yang dipilih</caption>
								<thead>
									<tr className="border-b border-base-300 text-xs font-semibold text-base-content/60">
										<th className="px-0 py-2.5 font-semibold" scope="col">
											Tanggal
										</th>
										<th className="px-0 py-2.5 text-right font-semibold" scope="col">
											Pendapatan
										</th>
									</tr>
								</thead>
								<tbody className="text-xs">
									{dailyRevenue.map(({ date, total }) => (
										<tr key={date} className="border-b border-base-200">
											<td className="px-0 py-3 text-base-content/80">{formatDateIndo(date, { day: "numeric", month: "short" })}</td>
											<td className="px-0 py-3 text-right font-medium text-base-content">{formatRupiah(total)}</td>
										</tr>
									))}
								</tbody>
								{!loading && dailyRevenue.length > 0 && (
									<tfoot>
										<tr className="border-t border-base-300 text-xs font-bold text-base-content">
											<th className="px-0 pt-3.5 pb-1" scope="row">
												Total
											</th>
											<td className="px-0 pt-3.5 pb-1 text-right">{formatRupiah(data?.total)}</td>
										</tr>
									</tfoot>
								)}
							</table>
						</div>

						{!loading && highestDay && (
							<p className="mt-4 text-xs text-base-content/55">
								{highestDay.total > 0
									? `Tertinggi: ${formatDateIndo(highestDay.date, { day: "numeric", month: "short" })} · ${formatRupiah(highestDay.total)}`
									: "Belum ada pendapatan pada rentang tanggal ini."}
							</p>
						)}
					</div>
				</div>
			</div>
		</article>
	);
};

export default RevenueStats;
