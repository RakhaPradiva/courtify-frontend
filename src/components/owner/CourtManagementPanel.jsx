import { useRef, useState } from "react";
import { FiPlus } from "react-icons/fi";
import { Alert } from "../common";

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
						Daftar Lapangan ({courts.length})
					</h2>
					<button type="button" className="btn btn-primary btn-sm gap-1.5 font-semibold" onClick={onAdd}>
						<FiPlus aria-hidden="true" />
						Tambah Lapangan
					</button>
				</div>

				{error && (
					<Alert className="alert-error text-sm">
						<span>{error.message}</span>
						<button type="button" className="btn btn-sm" onClick={onRetry}>
							Coba lagi
						</button>
					</Alert>
				)}

				{mutationError && (
					<Alert className="alert-error text-sm">
						<span>{mutationError}</span>
					</Alert>
				)}

				{loading && (
					<div className="space-y-3" role="status" aria-busy="true" aria-label="Memuat daftar lapangan">
						{[0, 1].map((item) => (
							<div key={item} className="skeleton h-28 rounded-box" />
						))}
					</div>
				)}

				{!loading && !error && courts.length === 0 && (
					<div className="rounded-box border border-dashed border-base-300 px-4 py-8 text-center">
						<h3 className="text-sm font-semibold">Belum ada lapangan</h3>
						<p className="mt-1 text-xs text-base-content/60">Tambahkan lapangan agar bisa mengatur harga dan jadwal booking.</p>
					</div>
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

				<p className="text-xs text-base-content/55">Perubahan lapangan akan terlihat di halaman booking pelanggan.</p>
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
						Hapus Lapangan?
					</h3>
					<p id="delete-court-modal-description" className="py-4 text-sm text-base-content/75">
						Hapus <span className="font-semibold text-base-content">{courtToDelete?.name}</span>? Harga, jadwal, dan ulasan terkait dapat ikut terhapus. Lapangan yang sudah
						memiliki booking tidak dapat dihapus.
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
