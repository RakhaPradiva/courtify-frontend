import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ownerApplicationsApi } from "../../api";
import { useAuth, useToast } from "../../contexts";
import { useApi } from "../../hooks";
import { getApplicationStatusMeta, ROLES } from "../../lib/constants";
import { getInitials } from "../../lib/format";
import { Skeleton } from "../../components/common";
import EditProfileForm from "../../components/profile/EditProfileForm";

const ROLE_LABEL = {
	[ROLES.CUSTOMER]: "Customer",
};

const ProfilePage = () => {
	const { user, isCustomer, updateProfile } = useAuth();
	const toast = useToast();
	const location = useLocation();
	const [isEditing, setIsEditing] = useState(false);
	const [applicationNotice] = useState(() => location.state?.ownerApplicationNotice ?? "");
	const noticeShownRef = useRef(false);

	const { data: latestApplication, loading: loadingApplication } = useApi((signal) => ownerApplicationsApi.getMyLatestApplication({ signal }), [user?.id, isCustomer], {
		enabled: Boolean(user && isCustomer),
	});

	if (!user) return null;

	const applicationStatusMeta = latestApplication ? getApplicationStatusMeta(latestApplication.status) : null;

	const displayName = user.name || user.email || "Pengguna";
	const status = user.status;

	const details = [
		{ label: "Email", value: user.email },
		{ label: "Nomor telepon", value: user.phone },
		{ label: "Role", value: ROLE_LABEL[user.role] ?? user.role, valueClassName: "text-primary" },
		{ label: "Status", value: status === "active" ? "Aktif" : "Nonaktif", valueClassName: status === "active" ? "text-success" : "text-error" },
	];

	// eslint-disable-next-line react-hooks/rules-of-hooks
	useEffect(() => {
		if (!applicationNotice || noticeShownRef.current) return;
		noticeShownRef.current = true;
		toast.success(applicationNotice);
	}, [applicationNotice, toast]);

	return (
		<section className="mx-auto w-full max-w-7xl px-4 pb-12 pt-4 sm:px-8 lg:px-12" aria-labelledby="profile-heading">
			<h1 id="profile-heading" className="mb-6 text-2xl font-bold sm:text-3xl">
				Profil saya
			</h1>

			<div className="grid items-start gap-5 lg:grid-cols-5">
				<div className="rounded-box border border-base-300 bg-base-100 p-6 sm:p-8 lg:col-span-3">
					<div className="flex items-center justify-between gap-4">
						<h2 className="text-lg font-bold sm:text-xl">Informasi akun</h2>
						{!isEditing && (
							<button
								type="button"
								className="btn btn-sm btn-outline btn-secondary"
								onClick={() => {
									setIsEditing(true);
								}}
							>
								Ubah
							</button>
						)}
					</div>

					<div className="mt-6 flex items-center gap-4">
						<span aria-hidden="true" className="flex size-20 shrink-0 items-center justify-center rounded-full bg-primary/15 text-2xl font-bold text-accent">
							{getInitials(displayName)}
						</span>
						<p className="min-w-0 wrap-break-word text-lg font-bold">{displayName}</p>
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

				{isCustomer && (
					<aside className="rounded-box bg-primary/10 p-6 sm:p-8 lg:col-span-2" aria-labelledby="owner-cta-heading">
						<div className="flex flex-wrap items-start justify-between gap-2">
							<h2 id="owner-cta-heading" className="text-lg font-bold sm:text-xl">
								{latestApplication ? "Pengajuan mitra owner" : "Bergabung jadi mitra owner Courtify"}
							</h2>
							{applicationStatusMeta && !loadingApplication && <span className={`badge shrink-0 ${applicationStatusMeta.badgeClass}`}>{applicationStatusMeta.label}</span>}
						</div>

						<p className="mt-3 text-sm text-secondary">
							{latestApplication
								? `Pengajuan untuk usaha "${latestApplication.business_name}" sudah tercatat. Pantau progres verifikasi atau perbarui jika perlu.`
								: "Daftarkan diri dan kelola jadwal, harga, serta booking dalam satu tempat sebagai mitra owner Courtify."}
						</p>

						{loadingApplication ? (
							<Skeleton className="mt-6 h-10 w-full rounded-field" />
						) : (
							<Link to="/apply-owner" className="btn btn-accent mt-6 w-full">
								{latestApplication ? "Lihat status pengajuan" : "Ajukan jadi owner"} <span aria-hidden="true">↗</span>
							</Link>
						)}

						<p className="mt-4 text-xs text-secondary">
							{latestApplication ? "Estimasi verifikasi admin 1–2 hari kerja." : "Pengajuan bisa perlu verifikasi identitas dan info usaha."}
						</p>
					</aside>
				)}
			</div>
		</section>
	);
};

export default ProfilePage;
