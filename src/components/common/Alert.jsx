import { FiAlertCircle, FiAlertTriangle, FiCheckCircle, FiInfo, FiX } from "react-icons/fi";

const VARIANTS = {
	info: {
		className: "alert-info",
		role: "status",
		icon: FiInfo,
		chipClassName: "bg-info/10 text-info",
		borderClassName: "border-info/25",
	},
	success: {
		className: "alert-success",
		role: "status",
		icon: FiCheckCircle,
		chipClassName: "bg-success/10 text-success",
		borderClassName: "border-success/25",
	},
	warning: {
		className: "alert-warning",
		role: "alert",
		icon: FiAlertTriangle,
		chipClassName: "bg-warning/8 text-warning",
		borderClassName: "border-warning/25",
	},
	error: {
		className: "alert-error",
		role: "alert",
		icon: FiAlertCircle,
		chipClassName: "bg-error/10 text-error",
		borderClassName: "border-error/25",
	},
};

const SIZES = {
	xs: { alert: "text-xs", chip: "size-6", icon: 13 },
	sm: { alert: "text-sm", chip: "size-7", icon: 15 },
	md: { alert: "text-sm sm:text-[15px]", chip: "size-8", icon: 17 },
};

const LEGACY_VARIANT_CLASS = /\balert-(info|success|warning|error)\b/;

/**
 * Alert terpadu untuk info, sukses, peringatan, dan error.
 *
 * `variant` menentukan warna, ikon, dan role ARIA. Kelas `alert-*` lama pada
 * `className` tetap dikenali agar pemakaian lama tidak kehilangan warna.
 */
const Alert = ({
	variant,
	title,
	children,
	icon,
	action,
	onClose,
	closeLabel = "Tutup notifikasi",
	size = "md",
	className = "",
	...props
}) => {
	const legacyMatch = className.match(LEGACY_VARIANT_CLASS);
	const resolvedVariant = VARIANTS[variant] ? variant : (legacyMatch?.[1] ?? "info");
	const meta = VARIANTS[resolvedVariant];
	const sizeMeta = SIZES[size] ?? SIZES.md;
	const Icon = meta.icon;
	const cleanedClassName = className.replace(LEGACY_VARIANT_CLASS, "").replace(/\s+/g, " ").trim();

	return (
		<div
			role={meta.role}
			className={`alert alert-soft ${meta.className} border ${meta.borderClassName} ${sizeMeta.alert} ${cleanedClassName}`}
			{...props}
		>
			{icon !== false && (
				<span className={`grid shrink-0 place-items-center rounded-full ${meta.chipClassName} ${sizeMeta.chip}`} aria-hidden="true">
					{icon ?? <Icon size={sizeMeta.icon} />}
				</span>
			)}
			<div className="min-w-0 flex-1">
				{title && <p className="font-semibold leading-snug">{title}</p>}
				{children && <div className={title ? "mt-0.5" : undefined}>{children}</div>}
			</div>
			{action && <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">{action}</div>}
			{onClose && (
				<button type="button" className="btn btn-ghost btn-xs btn-square shrink-0" aria-label={closeLabel} onClick={onClose}>
					<FiX aria-hidden="true" />
				</button>
			)}
		</div>
	);
};

export default Alert;
