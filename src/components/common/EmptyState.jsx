import { FiInbox } from "react-icons/fi";

const TONES = {
	primary: "bg-primary/10 text-primary",
	neutral: "bg-base-200 text-base-content/60",
	success: "bg-success/10 text-success",
	warning: "bg-warning/10 text-warning",
	error: "bg-error/10 text-error",
};

/**
 * Empty state standar: ikon dalam lingkaran, judul, deskripsi singkat, dan CTA.
 *
 * `compact` dipakai di dalam kartu/panel kecil, `bordered` untuk area kosong
 * yang berdiri sendiri.
 */
const EmptyState = ({
	icon: Icon = FiInbox,
	title,
	description,
	action,
	tone = "primary",
	titleAs: Heading = "h3",
	compact = false,
	bordered = false,
	className = "",
	children,
}) => (
	<div
		className={`flex flex-col items-center text-center ${compact ? "px-4 py-8" : "px-6 py-12"} ${
			bordered ? "rounded-box border border-dashed border-base-300 bg-base-100" : ""
		} ${className}`}
	>
		<span className={`grid size-12 shrink-0 place-items-center rounded-full ${TONES[tone] ?? TONES.primary}`} aria-hidden="true">
			<Icon size={22} />
		</span>
		{title && <Heading className="mt-4 text-base font-bold text-base-content">{title}</Heading>}
		{description && <p className="mt-1 max-w-sm text-sm text-base-content/60">{description}</p>}
		{action && <div className="mt-4">{action}</div>}
		{children}
	</div>
);

export default EmptyState;
