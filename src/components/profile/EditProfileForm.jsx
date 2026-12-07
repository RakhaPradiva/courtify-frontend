import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Alert } from "../common";
import { mapServerErrorsToForm, useMutation } from "../../hooks";
import { updateProfileSchema } from "../../lib/schemas";

const EditProfileForm = ({ user, updateProfile, onCancel, onSaved }) => {
	const {
		register,
		handleSubmit,
		setError,
		formState: { errors, isDirty },
	} = useForm({
		resolver: zodResolver(updateProfileSchema),
		defaultValues: {
			name: user.name ?? "",
			email: user.email ?? "",
			phone: user.phone ?? "",
		},
	});

	const { run, loading, error } = useMutation(updateProfile);

	useEffect(() => {
		if (!isDirty) return undefined;
		const handler = (event) => {
			event.preventDefault();
			event.returnValue = "";
		};
		window.addEventListener("beforeunload", handler);
		return () => window.removeEventListener("beforeunload", handler);
	}, [isDirty]);

	const onSubmit = async (values) => {
		const result = await run({ ...values, phone: values.phone ? values.phone : null });
		if (!result.ok) {
			if (result.error?.status === 422 && result.error?.errors) {
				mapServerErrorsToForm(result.error.errors, setError);
			}
			return;
		}
		onSaved();
	};

	return (
		<>
			<form className="mt-6" onSubmit={handleSubmit(onSubmit)} noValidate aria-busy={loading}>
				<div className="space-y-4">
					<div className="grid gap-1 sm:grid-cols-3 sm:items-start sm:gap-4">
						<label htmlFor="profile-name" className="text-sm text-secondary sm:py-2.5">
							Nama lengkap
						</label>
						<div className="sm:col-span-2">
							<input
								id="profile-name"
								type="text"
								autoComplete="name"
								className={`input w-full ${errors.name ? "input-error" : ""}`}
								aria-invalid={Boolean(errors.name)}
								{...register("name")}
							/>
							{errors.name && (
								<p role="alert" className="mt-1 text-xs font-medium text-error">
									{errors.name.message}
								</p>
							)}
						</div>
					</div>

					<div className="grid gap-1 sm:grid-cols-3 sm:items-start sm:gap-4">
						<span className="text-sm text-secondary sm:py-2.5">Email</span>
						<div className="sm:col-span-2">
							<p className="wrap-break-word text-sm font-semibold">{user.email}</p>
							<p className="text-xs text-secondary">Email tidak dapat diubah.</p>
						</div>
					</div>

					<div className="grid gap-1 sm:grid-cols-3 sm:items-start sm:gap-4">
						<label htmlFor="profile-phone" className="text-sm text-secondary sm:py-2.5">
							Nomor telepon
						</label>
						<div className="sm:col-span-2">
							<input
								id="profile-phone"
								type="tel"
								inputMode="tel"
								autoComplete="tel"
								placeholder="08xxxxxxxxxx"
								className={`input w-full ${errors.phone ? "input-error" : ""}`}
								aria-invalid={Boolean(errors.phone)}
								{...register("phone")}
							/>
							{errors.phone && (
								<p role="alert" className="mt-1 text-xs font-medium text-error">
									{errors.phone.message}
								</p>
							)}
						</div>
					</div>
				</div>

				{error && error.status !== 422 && <Alert className="alert-error mt-4 text-sm">{error.message || "Profil tidak dapat disimpan."}</Alert>}

				<div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
					<button type="button" className="btn btn-outline btn-error w-full sm:w-auto" disabled={loading} onClick={onCancel}>
						Batal
					</button>
					<button type="submit" className="btn btn-accent w-full sm:w-auto" disabled={loading}>
						{loading && <span className="loading loading-spinner loading-xs" />}
						{loading ? "Menyimpan..." : "Simpan Perubahan"}
					</button>
				</div>
			</form>
		</>
	);
};

export default EditProfileForm;
