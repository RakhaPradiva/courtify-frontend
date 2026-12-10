/**
 * Primitif skeleton untuk state loading konten.
 *
 * Gunakan bentuk yang menyerupai konten asli agar layout tidak bergeser saat
 * data selesai dimuat. State loading untuk aksi singkat memakai spinner tombol.
 */

export const Skeleton = ({ className = "", ...props }) => (
	<div className={`skeleton ${className}`} aria-hidden="true" {...props} />
);

export const LoadingState = ({ label = "Memuat konten", className = "", children }) => (
	<div role="status" aria-busy="true" aria-label={label} className={className}>
		{children}
	</div>
);

export const SkeletonText = ({ lines = 3, className = "", lineClassName = "h-3" }) => (
	<div className={`space-y-2 ${className}`} aria-hidden="true">
		{Array.from({ length: lines }, (_, index) => (
			<div key={index} className={`skeleton rounded-field ${lineClassName} ${index === lines - 1 ? "w-2/3" : "w-full"}`} />
		))}
	</div>
);

export const SkeletonCard = ({ lines = 2, className = "" }) => (
	<div className={`card card-border border-base-300 bg-base-100 ${className}`} aria-hidden="true">
		<div className="card-body gap-3 p-5 sm:p-6">
			<div className="skeleton h-4 w-1/2 rounded-field" />
			<SkeletonText lines={lines} />
		</div>
	</div>
);

export const SkeletonTable = ({ rows = 5, columns = 5, label = "Memuat tabel", className = "" }) => (
	<div className={`overflow-x-auto ${className}`} role="status" aria-busy="true" aria-label={label}>
		<table className="table w-full">
			<tbody>
				{Array.from({ length: rows }, (_, rowIndex) => (
					<tr key={rowIndex} aria-hidden="true">
						{Array.from({ length: columns }, (_, cellIndex) => (
							<td key={cellIndex} className="px-3 py-4 first:pl-4 sm:first:pl-6">
								<div className="skeleton h-4 w-24 rounded-field" />
							</td>
						))}
					</tr>
				))}
			</tbody>
		</table>
	</div>
);

export const SkeletonList = ({ rows = 4, label = "Memuat daftar", itemClassName = "h-20", className = "" }) => (
	<div className={`space-y-3 ${className}`} role="status" aria-busy="true" aria-label={label}>
		{Array.from({ length: rows }, (_, index) => (
			<div key={index} className={`skeleton rounded-box ${itemClassName}`} aria-hidden="true" />
		))}
	</div>
);
