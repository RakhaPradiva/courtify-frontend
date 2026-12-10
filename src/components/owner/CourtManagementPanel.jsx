import { useRef, useState } from "react";
import { FiGrid, FiPlus } from "react-icons/fi";
import { Alert, EmptyState, ErrorState, SkeletonList } from "../common";

const CourtListItem = ({ court, selected, deleting, deletingCourtId, onSelect, onEdit, onDelete }) => {
	const isDeleting = deletingCourtId === court.id;

	return (
		<li
			role="option"
			aria-selected={selected}
			tabIndex={0}
			className={`cursor-pointer rounded-box border p-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
				selected ? "border-primary bg-primary/5 ring-1 ring-primary" : "border-base-300 bg-base-100 hover:border-base-content/25"
			}`}
			onClick={onSelect}
			onKeyDown={(event) => {
				if (event.target !== event.currentTarget) return;
				if (event.key === "Enter" || event.key === " ") {
					event.preventDefault();
					onSelect();
				}
			}}
		>
			<div className="space-y-1">
				<div className="flex items-center justify-between gap-2">
					<h3 className="min-w-0 text-sm font-bold text-base-content">{court.name}</h3>
					<span className={`badge badge-sm font-semibold ${court.is_active ? "badge-soft badge-success" : "badge-soft badge-neutral"}`}>
						{court.is_active ? "Aktif" : "Nonaktif"}
					</span>
				</div>
				<p className="text-xs text-base-content/60">
					{court.surface?.trim() || "Permukaan belum ditentukan"} · {court.is_indoor ? "Indoor" : "Outdoor"}
				</p>
			</div>

			<div className="mt-4 grid grid-cols-2 gap-2" onClick={(event) => event.stopPropagation()} onKeyDown={(event) => event.stopPropagation()}>
				<button type="button" className="btn btn-sm border-base-300 bg-base-100 font-semibold hover:bg-base-200" disabled={deleting} onClick={onEdit}>
					Ubah
				</button>
				<button type="button" className="btn btn-soft btn-error btn-sm font-semibold" aria-label={`Hapus ${court.name}`} disabled={deleting} onClick={onDelete}>
					{isDeleting ? <span className="loading loading-spinner loading-xs" aria-label="Menghapus lapangan" /> : "Hapus"}
				</button>
			</div>
		</li>
	);
};

const CourtManagementPanel = ({ courts, selectedCourtId, loading, error, mutationError, deleting, deletingCourtId, onRetry, onSelect, onAdd, onEdit, onDelete }) => {
	const confirmDialogRef = useRef(null);
	const [courtToDelete, setCourtToDelete] = useState(null);

	const openDeleteConfirm = (court) => {
		setCourtToDelete(court);
		confirmDialogRef.current?.showModal();
	};

	const handleConfirmDelete = () => {
		if (!courtToDelete) return;
		const targetCourt = courtToDelete;
		confirmDialogRef.current?.close();
		onDelete(targetCourt);
	};

	return (
		<section className="card card-border min-w-0 border-base-300 bg-base-100" aria-labelledby="court-list-heading">
			<div className="card-body gap-5 p-5 sm:p-6">
				<div className="flex flex-wrap items-center justify-between gap-3">
					<h2 id="court-list-heading" className="text-base font-bold">
						Daftar lapangan ({courts.length})
					</h2>
					<button type="button" className="btn btn-primary btn-sm gap-1.5 font-semibold" onClick={onAdd}>
						<FiPlus aria-hidden="true" />
						Tambah lapangan
					</button>
				</div>

				{error && <ErrorState error={error} onRetry={onRetry} size="sm" title="Daftar lapangan gagal dimuat" />}

				{mutationError && (
					<Alert variant="error" size="sm">
						{mutationError}
					</Alert>
				)}

				{loading && <SkeletonList rows={2} label="Memuat daftar lapangan" itemClassName="h-28" />}

				{!loading && !error && courts.length === 0 && (
					<EmptyState
						icon={FiGrid}
						title="Belum ada lapangan"
						description="Tambah lapangan agar bisa mengatur harga dan jadwal booking."
						compact
						bordered
					/>
				)}

				{courts.length > 0 && (
					<ul role="listbox" aria-label="Pilih lapangan" className="space-y-3">
						{courts.map((court) => (
							<CourtListItem
								key={court.id}
								court={court}
								selected={court.id === selectedCourtId}
								deleting={deleting}
								deletingCourtId={deletingCourtId}
								onSelect={() => onSelect(court.id)}
								onEdit={() => onEdit(court)}
								onDelete={() => openDeleteConfirm(court)}
							/>
						))}
					</ul>
				)}

				<p className="text-xs text-base-content/60">Perubahan lapangan langsung terlihat di halaman booking pelanggan.</p>
			</div>

			<dialog
				ref={confirmDialogRef}
				id="delete-court-modal"
				className="modal"
				aria-labelledby="delete-court-modal-title"
				aria-describedby="delete-court-modal-description"
				onClose={() => setCourtToDelete(null)}
			>
				<div className="modal-box">
					<h3 id="delete-court-modal-title" className="text-lg font-bold">
						Hapus lapangan?
					</h3>
					<p id="delete-court-modal-description" className="py-4 text-sm text-base-content/75">
						Hapus <span className="font-semibold text-base-content">{courtToDelete?.name}</span>? Harga, jadwal, dan ulasan terkait bisa ikut terhapus. Lapangan yang sudah
						punya booking tidak bisa dihapus.
					</p>
					<form method="dialog" className="modal-action">
						<button className="btn" autoFocus>
							Batal
						</button>
						<button type="button" className="btn btn-error" onClick={handleConfirmDelete}>
							Hapus
						</button>
					</form>
				</div>
				<form method="dialog" className="modal-backdrop">
					<button>close</button>
				</form>
			</dialog>
		</section>
	);
};

export default CourtManagementPanel;
