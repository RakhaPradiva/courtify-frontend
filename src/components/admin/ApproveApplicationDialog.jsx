import { useEffect, useRef } from "react";
import { FiX } from "react-icons/fi";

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
					Akun <span className="font-semibold text-base-content">{application?.user?.name ?? "pemohon"}</span> akan langsung berubah menjadi Owner dan mendapat akses dashboard Owner.
				</p>
				<p className="mt-2 text-sm font-semibold text-error">Tindakan ini tidak dapat dibatalkan.</p>

				{error && (
					<p role="alert" className="mt-3 text-sm font-medium text-error">
						{error}
					</p>
				)}

				<div className="modal-action">
					<button type="button" className="btn btn-sm" disabled={submitting} onClick={() => dialogRef.current?.close()}>
						Batal
					</button>
					<button type="button" className="btn btn-primary btn-sm font-semibold" disabled={submitting} onClick={onConfirm}>
						{submitting ? (
							<>
								<span className="loading loading-spinner loading-xs" aria-hidden="true" />
								Memproses...
							</>
						) : (
							"Setujui"
						)}
					</button>
				</div>
			</div>
		</dialog>
	);
};

export default ApproveApplicationDialog;