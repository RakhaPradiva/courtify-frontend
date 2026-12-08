import { useEffect, useRef } from "react";
import { FiX } from "react-icons/fi";
import { USER_STATUSES } from "../../lib/constants";

const COPY = {
	[USER_STATUSES.SUSPENDED]: {
		title: "Tangguhkan akun ini?",
		description: "Akun ini tidak akan bisa masuk sampai diaktifkan kembali.",
		confirmLabel: "Tangguhkan",
		buttonClass: "btn-error",
	},
	[USER_STATUSES.ACTIVE]: {
		title: "Aktifkan akun ini?",
		description: "Akun ini akan bisa masuk kembali dengan peran yang sama.",
		confirmLabel: "Aktifkan",
		buttonClass: "btn-primary",
	},
};

const StatusChangeDialog = ({ user, nextStatus, submitting, error, onConfirm, onCancel }) => {
	const dialogRef = useRef(null);
	const copy = COPY[nextStatus] ?? COPY[USER_STATUSES.SUSPENDED];

	useEffect(() => {
		const dialog = dialogRef.current;
		if (dialog && !dialog.open) dialog.showModal();
	}, []);

	return (
		<dialog
			ref={dialogRef}
			className="modal"
			aria-labelledby="status-change-title"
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
					<h2 id="status-change-title" className="text-lg font-bold">
						{copy.title}
					</h2>
					<button type="button" className="btn btn-ghost btn-sm btn-square shrink-0" aria-label="Tutup konfirmasi" disabled={submitting} onClick={() => dialogRef.current?.close()}>
						<FiX aria-hidden="true" />
					</button>
				</div>

				<p className="mt-2 text-sm text-base-content/70">
					Akun <span className="font-semibold text-base-content">{user?.name ?? "pengguna"}</span>
					{user?.email ? <span className="text-base-content/60"> ({user.email})</span> : null}. {copy.description}
				</p>

				{error && (
					<p role="alert" className="mt-3 text-sm font-medium text-error">
						{error}
					</p>
				)}

				<div className="modal-action">
					<button type="button" className="btn btn-sm" disabled={submitting} onClick={() => dialogRef.current?.close()}>
						Batal
					</button>
					<button type="button" className={`btn btn-sm font-semibold ${copy.buttonClass}`} disabled={submitting} onClick={onConfirm}>
						{submitting ? (
							<>
								<span className="loading loading-spinner loading-xs" aria-hidden="true" />
								Memproses...
							</>
						) : (
							copy.confirmLabel
						)}
					</button>
				</div>
			</div>
		</dialog>
	);
};

export default StatusChangeDialog;