import { useId, useRef, useState } from "react";
import { FiAlertCircle, FiFileText, FiTrash2, FiUploadCloud } from "react-icons/fi";
import { UPLOAD_LIMITS } from "../../lib/constants";

const ACCEPTED_EXTENSIONS = ["jpg", "jpeg", "png", "pdf"];

const formatFileSize = (size) => (size < 1024 * 1024 ? `${Math.max(1, Math.round(size / 1024))} KB` : `${(size / (1024 * 1024)).toFixed(1)} MB`);

const UploadedFileCard = ({ item, disabled, onRemove }) => {
	const isImage = Boolean(item.previewUrl);

	return (
		<div className="flex min-w-0 items-center gap-3 rounded-box border border-success/40 bg-base-100 p-3">
			{isImage ? (
				<img src={item.previewUrl} alt={`Pratinjau ${item.file.name}`} className="size-11 shrink-0 rounded-field border border-base-300 object-cover" />
			) : (
				<span className="grid size-11 shrink-0 place-items-center rounded-field border border-base-300 bg-base-200 text-accent">
					<FiFileText size={18} aria-hidden="true" />
				</span>
			)}

			<div className="min-w-0 flex-1">
				<div className="flex flex-wrap items-center gap-2">
					<p className="truncate text-sm font-semibold">{item.file.name}</p>
					<span className="badge badge-xs badge-success badge-soft">Siap dikirim</span>
				</div>
				<p className="mt-0.5 text-xs text-secondary">{formatFileSize(item.file.size)}</p>
			</div>

			<button type="button" className="btn btn-ghost btn-sm text-error" disabled={disabled} aria-label={`Hapus ${item.file.name}`} onClick={onRemove}>
				<FiTrash2 aria-hidden="true" />
				<span className="hidden sm:inline">Hapus</span>
			</button>
		</div>
	);
};

const DocumentUploadZone = ({ files, onFilesChange, error, onErrorChange, disabled = false }) => {
	const inputId = useId();
	const helpId = useId();
	const errorId = useId();
	const fileInputRef = useRef(null);
	const [isNativeDragging, setIsNativeDragging] = useState(false);

	const currentItem = files[0] ?? null;

	const validateAndSetFile = (file) => {
		if (disabled || !file) return;

		const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
		const isAllowedType = UPLOAD_LIMITS.IDENTITY_MIME_TYPES.includes(file.type) || ACCEPTED_EXTENSIONS.includes(extension);

		if (!isAllowedType) {
			onErrorChange("Format file harus JPG, PNG, atau PDF.");
			if (fileInputRef.current) fileInputRef.current.value = "";
			return;
		}

		if (file.size > UPLOAD_LIMITS.MAX_FILE_SIZE_BYTES) {
			onErrorChange(`Ukuran "${file.name}" melebihi batas maksimal 2 MB.`);
			if (fileInputRef.current) fileInputRef.current.value = "";
			return;
		}

		if (currentItem?.previewUrl) {
			URL.revokeObjectURL(currentItem.previewUrl);
		}

		onErrorChange("");
		onFilesChange([
			{
				id: `${file.name}-${file.size}-${crypto.randomUUID()}`,
				file,
				previewUrl: file.type.startsWith("image/") ? URL.createObjectURL(file) : null,
			},
		]);

		if (fileInputRef.current) {
			fileInputRef.current.value = "";
		}
	};

	const handleRemove = () => {
		if (disabled) return;
		if (currentItem?.previewUrl) {
			URL.revokeObjectURL(currentItem.previewUrl);
		}
		onFilesChange([]);
		onErrorChange("");
		if (fileInputRef.current) {
			fileInputRef.current.value = "";
		}
	};

	const handleNativeDrop = (event) => {
		event.preventDefault();
		setIsNativeDragging(false);
		if (disabled) return;
		validateAndSetFile(event.dataTransfer.files?.[0]);
	};

	return (
		<div className="space-y-3">
			<label htmlFor={inputId} className="block text-xs font-semibold">
				Upload berkas identitas (KTP / NPWP / NIB){" "}
				<span className="text-error" aria-hidden="true">
					*
				</span>
			</label>

			<input
				ref={fileInputRef}
				id={inputId}
				className="sr-only"
				type="file"
				accept=".jpg,.jpeg,.png,.pdf"
				disabled={disabled}
				onChange={(event) => validateAndSetFile(event.target.files?.[0])}
				aria-describedby={error ? `${helpId} ${errorId}` : helpId}
			/>

			<div
				aria-disabled={disabled}
				className={`rounded-box border border-dashed p-5 text-center transition-colors sm:p-6 ${
					disabled
						? "cursor-not-allowed border-base-300 bg-base-200/50 opacity-60"
						: isNativeDragging
							? "border-primary bg-primary/10"
							: error
								? "border-error/60 bg-error/5"
								: "border-base-300 bg-base-200/70"
				}`}
				onDragEnter={(event) => {
					event.preventDefault();
					if (!disabled) setIsNativeDragging(true);
				}}
				onDragOver={(event) => event.preventDefault()}
				onDragLeave={(event) => {
					if (!event.currentTarget.contains(event.relatedTarget)) {
						setIsNativeDragging(false);
					}
				}}
				onDrop={handleNativeDrop}
			>
				<span className="mx-auto grid size-11 place-items-center rounded-full bg-primary/10 text-accent">
					<FiUploadCloud size={20} aria-hidden="true" />
				</span>
				<p className="mt-2.5 text-sm font-semibold">Tarik file dari perangkat atau klik untuk memilih</p>
				<p id={helpId} className="mt-1 text-xs text-secondary">
					JPG, PNG, atau PDF · Maksimal 2 MB · Pastikan identitas terbaca jelas dan tidak terpotong.
				</p>
				<button id="owner-identity-upload-btn" type="button" className="btn btn-sm btn-outline btn-accent mt-3" disabled={disabled} onClick={() => fileInputRef.current?.click()}>
					{currentItem ? "Ganti berkas" : "Pilih berkas"}
				</button>
			</div>

			{error && (
				<p id={errorId} className="flex items-start gap-2 text-sm text-error" role="alert">
					<FiAlertCircle className="mt-0.5 shrink-0" aria-hidden="true" />
					<span>{error}</span>
				</p>
			)}

			{currentItem && <UploadedFileCard item={currentItem} disabled={disabled} onRemove={handleRemove} />}
		</div>
	);
};

export default DocumentUploadZone;
