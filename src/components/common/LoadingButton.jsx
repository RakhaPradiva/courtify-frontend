/**
 * Tombol dengan spinner untuk aksi singkat (submit, simpan, hapus).
 *
 * Konten diganti `loadingText` selama proses berjalan agar lebar tombol tidak
 * melompat dan pengguna tetap tahu aksi mana yang sedang diproses.
 */
const LoadingButton = ({
	loading = false,
	loadingText,
	children,
	className = "btn btn-primary",
	type = "button",
	disabled = false,
	spinnerSize = "xs",
	...props
}) => (
	<button type={type} className={className} disabled={disabled || loading} aria-busy={loading || undefined} {...props}>
		{loading && <span className={`loading loading-spinner loading-${spinnerSize}`} aria-hidden="true" />}
		{loading && loadingText ? loadingText : children}
	</button>
);

export default LoadingButton;
