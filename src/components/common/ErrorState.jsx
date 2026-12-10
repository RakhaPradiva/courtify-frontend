import { FiRefreshCw } from "react-icons/fi";
import Alert from "./Alert";

const STATUS_COPY = {
	0: {
		title: "Tidak bisa terhubung",
		description: "Periksa koneksi internet, lalu coba lagi.",
	},
	401: {
		title: "Sesi berakhir",
		description: "Masuk kembali untuk melanjutkan.",
	},
	403: {
		title: "Akses ditolak",
		description: "Tidak ada izin untuk membuka data ini.",
	},
	404: {
		title: "Data tidak ditemukan",
		description: "Data ini mungkin sudah dihapus atau dipindah.",
	},
	422: {
		title: "Data belum valid",
		description: "Periksa kembali data yang dikirim.",
	},
	500: {
		title: "Server sedang bermasalah",
		description: "Terjadi kesalahan di server. Coba lagi nanti.",
	},
};

const NO_RETRY_STATUS = new Set([401, 403, 404]);

/**
 * Error state standar dengan judul ramah per status HTTP dan tombol coba lagi.
 *
 * `error` boleh berupa string atau objek { status, message } dari api client.
 */
const ErrorState = ({
	error,
	onRetry,
	title,
	description,
	retryLabel = "Coba lagi",
	action,
	size = "md",
	className = "",
	children,
}) => {
	const status = typeof error === "object" && error !== null ? error.status : undefined;
	const message = typeof error === "string" ? error : error?.message;
	const statusCopy = STATUS_COPY[status] ?? (status >= 500 ? STATUS_COPY[500] : null);
	const resolvedTitle = title ?? statusCopy?.title ?? "Terjadi kesalahan";
	const resolvedDescription = description ?? message ?? statusCopy?.description ?? "Coba lagi.";
	const canRetry = Boolean(onRetry) && !NO_RETRY_STATUS.has(status);

	const retryAction = canRetry ? (
		<button type="button" className="btn btn-error btn-soft btn-sm gap-1.5 font-semibold" onClick={onRetry}>
			<FiRefreshCw aria-hidden="true" />
			{retryLabel}
		</button>
	) : null;

	return (
		<Alert variant="error" title={resolvedTitle} action={action ?? retryAction} size={size} className={className}>
			{children ?? resolvedDescription}
		</Alert>
	);
};

export default ErrorState;
