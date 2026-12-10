import { useState } from "react";
import { FiChevronDown, FiChevronUp, FiInfo, FiMapPin } from "react-icons/fi";
import { EmptyState, Pagination, SkeletonTable } from "../common";
import { getVenueStatusMeta, VENUE_STATUSES } from "../../lib/constants";
import { formatSlotRange } from "../../lib/format";

const COLUMN_COUNT = 6;

const VenueDetails = ({ venue, onSelectStatus }) => {
	const isActive = venue.is_active;
	const courts = Array.isArray(venue.courts) ? venue.courts : [];
	const facilities = Array.isArray(venue.facilities) ? venue.facilities.filter((item) => typeof item === "string" && item.trim()) : [];

	return (
		<div className="grid gap-5 bg-base-200/50 px-4 py-5 sm:grid-cols-2 sm:px-6">
			<section aria-labelledby={`venue-courts-${venue.id}`}>
				<h3 id={`venue-courts-${venue.id}`} className="text-sm font-bold">Daftar lapangan ({venue.courts_count ?? courts.length})</h3>
				{courts.length ? (
					<ul className="mt-2 divide-y divide-base-300 rounded-box border border-base-300 bg-base-100">
						{courts.map((court) => (
							<li key={court.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 text-sm">
								<span className="font-medium">{court.name}</span>
								<span className="text-xs text-base-content/60">
									{[court.surface, court.is_indoor ? "Indoor" : "Outdoor"].filter(Boolean).join(" · ")}
								</span>
							</li>
						))}
					</ul>
				) : <p className="mt-2 text-sm text-base-content/60">Belum ada lapangan.</p>}
			</section>

			<div className="space-y-5">
				<section aria-labelledby={`venue-facilities-${venue.id}`}>
					<h3 id={`venue-facilities-${venue.id}`} className="text-sm font-bold">Fasilitas</h3>
					{facilities.length ? (
						<ul className="mt-2 flex flex-wrap gap-2">
							{facilities.map((facility) => <li key={facility} className="badge badge-outline">{facility}</li>)}
						</ul>
					) : <p className="mt-2 text-sm text-base-content/60">Fasilitas belum dicantumkan.</p>}
				</section>
				<section aria-labelledby={`venue-visibility-${venue.id}`} className="flex flex-wrap items-center justify-between gap-3 rounded-box border border-base-300 bg-base-100 p-3">
					<div>
						<h3 id={`venue-visibility-${venue.id}`} className="text-sm font-bold">Visibilitas katalog</h3>
						<p className="mt-0.5 text-xs text-base-content/60">{isActive ? "Venue tampil di katalog publik." : "Venue tidak tampil di katalog publik."}</p>
					</div>
					<button type="button" className={`btn btn-sm ${isActive ? "btn-outline btn-error" : "btn-primary"}`} onClick={() => onSelectStatus(venue)}>
						{isActive ? "Nonaktifkan" : "Aktifkan"}
					</button>
				</section>
			</div>
		</div>
	);
};

const VenueRow = ({ venue, expanded, onToggle, onSelectStatus }) => {
	const statusMeta = getVenueStatusMeta(venue.is_active ? VENUE_STATUSES.ACTIVE : VENUE_STATUSES.INACTIVE);
	const location = [venue.city, venue.address].filter((part) => typeof part === "string" && part.trim()).join(", ");
	const contact = venue.owner?.phone || venue.owner?.email;
	const hours = venue.open_time && venue.close_time ? formatSlotRange(venue.open_time, venue.close_time) : "Jam operasional belum tersedia";

	return (
		<>
			<tr className="border-b border-base-200 align-top transition-colors hover:bg-base-200/40">
				<td className="min-w-44 py-3.5 pl-4 pr-3 sm:pl-6">
					<p className="font-semibold">{venue.name}</p>
					<p className="mt-1 text-xs text-base-content/60">{venue.courts_count ?? 0} lapangan</p>
				</td>
				<td className="min-w-40 px-3 py-3.5">
					<p className="font-medium">{venue.owner?.name || "Pemilik tidak tersedia"}</p>
					<p className="mt-1 break-all text-xs text-base-content/60">{contact || "Kontak tidak tersedia"}</p>
				</td>
				<td className="min-w-48 px-3 py-3.5">
					<p className="flex items-start gap-1.5"><FiMapPin className="mt-0.5 size-3.5 shrink-0 text-base-content/60" aria-hidden="true" /><span>{location || "Alamat belum tersedia"}</span></p>
				</td>
				<td className="min-w-40 px-3 py-3.5 text-base-content/75">{hours}</td>
				<td className="px-3 py-3.5"><span className={`badge badge-sm whitespace-nowrap font-medium ${statusMeta.badgeClass}`}>{statusMeta.label}</span></td>
				<td className="whitespace-nowrap py-3.5 pl-3 pr-4 text-right sm:pr-6">
					<button type="button" className="btn btn-ghost btn-sm gap-1.5" aria-expanded={expanded} aria-controls={`venue-detail-${venue.id}`} onClick={onToggle}>
						{expanded ? "Tutup detail" : "Detail"}
						{expanded ? <FiChevronUp aria-hidden="true" /> : <FiChevronDown aria-hidden="true" />}
					</button>
				</td>
			</tr>
			{expanded && <tr id={`venue-detail-${venue.id}`}><td colSpan={COLUMN_COUNT} className="p-0"><VenueDetails venue={venue} onSelectStatus={onSelectStatus} /></td></tr>}
		</>
	);
};

const VenueEmptyState = ({ hasFilters, onResetFilters }) => (
	<EmptyState
		icon={FiMapPin}
		title={hasFilters ? "Venue tidak ditemukan" : "Belum ada venue"}
		description={hasFilters ? "Ubah kata kunci atau filter status." : "Venue yang terdaftar muncul di sini."}
		action={
			hasFilters ? (
				<button type="button" className="btn btn-outline btn-sm" onClick={onResetFilters}>
					Reset filter
				</button>
			) : null
		}
	/>
);

const VenueDirectoryTable = ({ venues, meta, loading, hasFilters, page, onPageChange, onSelectStatus, onResetFilters }) => {
	const venueList = Array.isArray(venues) ? venues : [];
	const [expandedId, setExpandedId] = useState(null);

	if (loading && venueList.length === 0) return <section className="card card-border overflow-hidden border-base-300 bg-base-100" aria-label="Daftar venue"><SkeletonTable rows={5} columns={COLUMN_COUNT} label="Memuat daftar venue" /></section>;
	if (!loading && venueList.length === 0) return <section className="card card-border border-base-300 bg-base-100" aria-label="Daftar venue"><VenueEmptyState hasFilters={hasFilters} onResetFilters={onResetFilters} /></section>;

	return (
		<section className="card card-border overflow-hidden border-base-300 bg-base-100" aria-label="Daftar venue" aria-busy={loading}>
			<p className="border-b border-base-300 px-4 py-2 text-xs text-base-content/60 sm:hidden">Geser tabel ke samping untuk melihat kolom lainnya.</p>
			<div className="overflow-x-auto" role="region" aria-label="Tabel venue, bisa digeser horizontal" tabIndex={0}>
				<table className="table w-full">
					<caption className="sr-only">Direktori venue, pemilik, lokasi, jam operasional, dan visibilitas katalog</caption>
					<thead><tr className="border-b border-base-300 text-xs font-semibold text-base-content/60">
						<th scope="col" className="py-3 pl-4 pr-3 text-left sm:pl-6">Nama venue</th>
						<th scope="col" className="px-3 py-3 text-left">Pemilik &amp; kontak</th>
						<th scope="col" className="px-3 py-3 text-left">Kota &amp; alamat</th>
						<th scope="col" className="px-3 py-3 text-left">Jam operasional</th>
						<th scope="col" className="px-3 py-3 text-left">Status katalog</th>
						<th scope="col" className="py-3 pl-3 pr-4 text-right sm:pr-6"><span className="sr-only">Detail dan aksi</span></th>
					</tr></thead>
					<tbody className="text-xs sm:text-[13px]">{venueList.map((venue) => <VenueRow key={venue.id} venue={venue} expanded={expandedId === venue.id} onToggle={() => setExpandedId((current) => current === venue.id ? null : venue.id)} onSelectStatus={onSelectStatus} />)}</tbody>
				</table>
			</div>
			<div className="flex flex-col gap-3 border-t border-base-300 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
				<p className="flex items-center gap-2 text-xs text-base-content/60" aria-live="polite"><FiInfo aria-hidden="true" />{loading ? "Memuat venue…" : `Menampilkan ${venueList.length} dari ${meta?.total ?? venueList.length} venue`}</p>
				<Pagination currentPage={meta?.current_page ?? page} lastPage={meta?.last_page ?? 1} onPageChange={onPageChange} label="Navigasi halaman venue" />
			</div>
		</section>
	);
};

export default VenueDirectoryTable;
