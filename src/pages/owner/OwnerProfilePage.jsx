import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth, useToast } from "../../contexts";
import { getUserRoleMeta, getUserStatusMeta, USER_STATUSES } from "../../lib/constants";
import { formatDateIndo, getInitials } from "../../lib/format";
import EditProfileForm from "../../components/profile/EditProfileForm";

const OwnerProfilePage = () => {
	const { user, hasVenue, updateProfile } = useAuth();
	const toast = useToast();
	const [isEditing, setIsEditing] = useState(false);

	if (!user) return null;

	const displayName = user.name || user.email || "Pengguna";
	const roleLabel = getUserRoleMeta(user.role).label;
	const statusMeta = getUserStatusMeta(user.status);
	const isActive = user.status === USER_STATUSES.ACTIVE;

	const details = [
		{ label: "Email", value: user.email },
		{ label: "Nomor Telepon", value: user.phone },
		{ label: "Status Akun", value: statusMeta.label, valueClassName: isActive ? "text-success" : "text-warning" },
		{ label: "Terdaftar Sejak", value: formatDateIndo(user.created_at) },
	];

	return (
		<section className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-8 sm:py-8" aria-labelledby="owner-profile-heading">
			<header className="space-y-1">
				<h1 id="owner-profile-heading" className="text-2xl font-bold tracking-tight text-base-content lg:text-3xl">
					Profil Saya
				</h1>
				<p className="text-sm text-base-content/60">Kelola info pribadi dan kontak akun owner.</p>
			</header>

			<div className="grid items-start gap-5 lg:grid-cols-5">
				<div className="rounded-box border border-base-300 bg-base-100 p-6 sm:p-8 lg:col-span-3">
					<div className="flex items-center justify-between gap-4">
						<h2 className="text-lg font-bold sm:text-xl">Informasi Pribadi</h2>
						{!isEditing && (
							<button type="button" className="btn btn-sm btn-outline btn-secondary" onClick={() => setIsEditing(true)}>
								Ubah
							</button>
						)}
					</div>

					<div className="mt-6 flex items-center gap-4">
						<span aria-hidden="true" className="flex size-20 shrink-0 items-center justify-center rounded-full bg-primary/15 text-2xl font-bold text-accent">
							{getInitials(displayName)}
						</span>
						<div className="min-w-0">
							<p className="wrap-break-word text-lg font-bold">{displayName}</p>
							<span className="badge badge-soft badge-primary mt-1">{roleLabel}</span>
						</div>
					</div>

					{isEditing ? (
						<EditProfileForm
							user={user}
							updateProfile={updateProfile}
							onCancel={() => setIsEditing(false)}
							onSaved={() => {
								setIsEditing(false);
								toast.success("Profil berhasil diperbarui.");
							}}
						/>
					) : (
						<>
							<dl className="mt-6 divide-y divide-base-300 border-t border-base-300">
								{details.map(({ label, value, valueClassName }) => (
									<div key={label} className="flex items-start justify-between gap-4 py-4">
										<dt className="text-sm text-secondary">{label}</dt>
										<dd className={`min-w-0 wrap-break-word text-right text-sm font-semibold ${valueClassName ?? ""}`}>{value || "-"}</dd>
									</div>
								))}
							</dl>
						</>
					)}
				</div>

				<aside className="rounded-box border border-base-300 bg-base-100 p-6 sm:p-8 lg:col-span-2" aria-labelledby="owner-quick-access-heading">
					<h2 id="owner-quick-access-heading" className="text-lg font-bold sm:text-xl">
						Akses Cepat
					</h2>
					<p className="mt-3 text-sm text-secondary">
						{hasVenue ? "Kelola operasional venue dari dashboard owner." : "Lengkapi venue pertama agar dashboard dan pengelolaan booking aktif."}
					</p>

					<div className="mt-6 flex flex-col gap-2">
						{hasVenue ? (
							<>
								<Link to="/owner/venues" className="btn btn-primary w-full">
									Kelola Venue
								</Link>
								<Link to="/owner/bookings" className="btn btn-outline w-full">
									Daftar Booking
								</Link>
							</>
						) : (
							<Link to="/owner/venues/new" className="btn btn-primary w-full">
								Buat venue pertama
							</Link>
						)}
					</div>
				</aside>
			</div>
		</section>
	);
};

export default OwnerProfilePage;
