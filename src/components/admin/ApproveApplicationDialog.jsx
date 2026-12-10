import { useEffect, useRef } from "react";
import { FiX } from "react-icons/fi";
import { Alert, LoadingButton } from "../common";

const ApproveApplicationDialog = ({ application, submitting, error, onConfirm, onCancel }) => {
	const dialogRef = useRef(null);

	useEffect(() => {
		const dialog = dialogRef.current;
		if (dialog && !dialog.open) dialog.showModal();
	}, []);

	return (
		<dialog
			ref={dialogRef}
			className="modal"
			aria-labelledby="approve-application-title"
			onCancel={(event) => {
				event.preventDefault();
				if (!submitting) onCancel();
			}}
			onClick={(event) => {
				if (event.target === dialogRef.current && !submitting) dialogRef.current.close();
			}}
			onClose={onCancel}
		>
			<div className="modal-box max-w-md">
				<div className="flex items-start justify-between gap-3">
					<h2 id="approve-application-title" className="text-lg font-bold">
						Setujui pengajuan ini?
					</h2>
					<button type="button" className="btn btn-ghost btn-sm btn-square shrink-0" aria-label="Tutup konfirmasi" disabled={submitting} onClick={() => dialogRef.current?.close()}>
						<FiX aria-hidden="true" />
					</button>
				</div>

				<p className="mt-2 text-sm text-base-content/70">
					Akun <span className="font-semibold text-base-content">{application?.user?.name ?? "pemohon"}</span> langsung menjadi owner dan mendapat akses dashboard owner.
				</p>
				<p className="mt-2 text-sm font-semibold text-error">Tindakan ini tidak bisa dibatalkan.</p>

				{error && (
					<Alert variant="error" size="sm" className="mt-3">
						{error}
					</Alert>
				)}

				<div className="modal-action">
					<button type="button" className="btn btn-sm" disabled={submitting} onClick={() => dialogRef.current?.close()}>
						Batal
					</button>
					<LoadingButton type="button" className="btn btn-primary btn-sm font-semibold" loading={submitting} loadingText="Memproses…" onClick={onConfirm}>
						Setujui
					</LoadingButton>
				</div>
			</div>
		</dialog>
	);
};

export default ApproveApplicationDialog;