import { FiEye, FiInbox } from "react-icons/fi";
import { getApplicationStatusMeta } from "../../lib/constants";
import { formatDateIndo } from "../../lib/format";
import { EmptyState, Pagination, SkeletonTable } from "../common";

const COLUMN_COUNT = 5;

const ApplicationRow = ({ application, onOpenDetail }) => {
	const status = getApplicationStatusMeta(application.status);
	const applicant = application.user ?? {};

	return (
		<tr className="border-b border-base-200 transition-colors hover:bg-base-200/40">
			<td className="py-3.5 pl-4 pr-3 sm:pl-6">
				<p className="font-semibold text-base-content">{applicant.name ?? "Pemohon"}</p>
				<p className="text-xs text-base-content/60">{applicant.email ?? "Email belum tersedia"}</p>
			</td>
			<td className="px-3 py-3.5">
				<p className="font-medium text-base-content">{application.business_name}</p>
				<p className="max-w-56 truncate text-xs text-base-content/60" title={application.venue_address}>
					{application.venue_address}
				</p>
			</td>
			<td className="whitespace-nowrap px-3 py-3.5 text-base-content/80">{formatDateIndo(application.created_at)}</td>
			<td className="px-3 py-3.5">
				<span className={`badge badge-sm whitespace-nowrap font-medium ${status.badgeClass}`}>{status.label}</span>
			</td>
			<td className="whitespace-nowrap px-3 py-3.5 text-right sm:pr-6">
				<button
					type="button"
					className="btn btn-ghost btn-xs gap-1 font-semibold text-primary"
					aria-label={`Lihat detail pengajuan ${application.business_name}`}
					onClick={() => onOpenDetail(application)}
				>
					<FiEye className="size-3.5" aria-hidden="true" />
					Detail
				</button>
			</td>
		</tr>
	);
};

const ApplicationEmptyState = ({ hasFilters, onResetFilters }) => (
	<EmptyState
		icon={FiInbox}
		title={hasFilters ? "Pengajuan tidak ditemukan" : "Belum ada pengajuan"}
		description={
			hasFilters
				? "Ubah kata kunci atau status untuk menemukan pengajuan."
				: "Pengajuan mitra owner dari pengguna muncul di sini untuk diverifikasi."
		}
		action={
			hasFilters ? (
				<button type="button" className="btn btn-outline btn-sm" onClick={onResetFilters}>
					Reset filter
				</button>
			) : null
		}
	/>
);

const ApplicationListTable = ({ applications, meta, loading, hasFilters, page, onPageChange, onOpenDetail, onResetFilters }) => {
	const applicationList = Array.isArray(applications) ? applications : [];

	if (loading && applicationList.length === 0) {
		return (
			<section className="card card-border overflow-hidden border-base-300 bg-base-100" aria-label="Daftar pengajuan">
				<SkeletonTable rows={5} columns={COLUMN_COUNT} label="Memuat daftar pengajuan" />
			</section>
		);
	}

	if (!loading && applicationList.length === 0) {
		return (
			<section className="card card-border border-base-300 bg-base-100" aria-label="Daftar pengajuan">
				<ApplicationEmptyState hasFilters={hasFilters} onResetFilters={onResetFilters} />
			</section>
		);
	}

	return (
		<section className="card card-border overflow-hidden border-base-300 bg-base-100" aria-label="Daftar pengajuan" aria-busy={loading}>
			<p className="border-b border-base-300 px-4 py-2 text-xs text-base-content/60 sm:hidden">Geser tabel ke samping untuk melihat kolom lainnya.</p>
			<div className="overflow-x-auto" role="region" aria-label="Tabel pengajuan, bisa digeser horizontal" tabIndex={0}>
				<table className="table w-full">
					<caption className="sr-only">Daftar pengajuan mitra owner beserta status verifikasi</caption>
					<thead>
						<tr className="border-b border-base-300 text-xs font-semibold text-base-content/60">
							<th scope="col" className="py-3 pl-4 pr-3 text-left font-semibold sm:pl-6">
								Pemohon
							</th>
							<th scope="col" className="px-3 py-3 text-left font-semibold">
								Nama usaha
							</th>
							<th scope="col" className="px-3 py-3 text-left font-semibold">
								Diajukan
							</th>
							<th scope="col" className="px-3 py-3 text-left font-semibold">
								Status
							</th>
							<th scope="col" className="py-3 pl-3 pr-4 text-right font-semibold sm:pr-6">
								<span className="sr-only">Aksi</span>
							</th>
						</tr>
					</thead>
					<tbody className="text-xs sm:text-[13px]">
						{applicationList.map((application) => (
							<ApplicationRow key={application.id} application={application} onOpenDetail={onOpenDetail} />
						))}
					</tbody>
				</table>
			</div>

			<div className="flex flex-col gap-3 border-t border-base-300 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
				<p className="text-xs text-base-content/60" aria-live="polite">
					{loading ? "Memuat pengajuan…" : `Menampilkan ${applicationList.length} dari ${meta?.total ?? applicationList.length} pengajuan`}
				</p>
				<Pagination currentPage={meta?.current_page ?? page} lastPage={meta?.last_page ?? 1} onPageChange={onPageChange} label="Navigasi halaman pengajuan" />
			</div>
		</section>
	);
};

export default ApplicationListTable;
