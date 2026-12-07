import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema } from "../../lib/schemas";
import { useAuth } from "../../contexts";
import { mapServerErrorsToForm, useMutation } from "../../hooks";
import { getDefaultHomeByRole } from "../../routes/guards";
import logoBrand from "../../assets/courtify-logo-brand.png";
import { Alert } from "../../components/common";

const RegisterPage = () => {
	const navigate = useNavigate();
	const location = useLocation();
	const { register: registerUser } = useAuth();

	const {
		register,
		handleSubmit,
		setError,
		formState: { errors },
	} = useForm({
		resolver: zodResolver(registerSchema),
		defaultValues: {
			name: "",
			email: "",
			phone: "",
			password: "",
			password_confirmation: "",
			agree: false,
		},
	});

	const { run, loading, error } = useMutation(registerUser);

	const onSubmit = async (values) => {
		const result = await run({
			name: values.name,
			email: values.email,
			phone: values.phone,
			password: values.password,
			password_confirmation: values.password_confirmation,
		});

		if (!result.ok) {
			if (result.error?.status === 422 && result.error?.errors) {
				mapServerErrorsToForm(result.error.errors, setError);
			}
			return;
		}

		navigate(location.state?.from?.pathname || getDefaultHomeByRole(result.data), { replace: true });
	};

	return (
		<div className="card bg-base-100 border border-base-300 shadow-sm">
			<div className="card-body gap-6 p-8">
				<header className="flex flex-col gap-6">
					<img src={logoBrand} alt="Courtify" className="self-center" width={250} height={300} />
					<div className="space-y-1">
						<h1 className="text-2xl font-bold tracking-tight">Buat akun Courtify</h1>
						<p className="text-sm text-secondary">Daftar sekali, lalu mulai booking lapangan.</p>
					</div>
				</header>

				{error && error.status !== 422 && <Alert className="alert-error">{error.message}</Alert>}

				<form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<fieldset className="fieldset">
							<legend className="fieldset-legend">Nama</legend>
							<input
								id="name"
								type="text"
								autoComplete="name"
								placeholder="Nama lengkap"
								className={`input w-full ${errors.name ? "input-error" : ""}`}
								aria-invalid={Boolean(errors.name)}
								{...register("name")}
							/>
							{errors.name && <p className="text-xs font-medium text-error">{errors.name.message}</p>}
						</fieldset>

						<fieldset className="fieldset">
							<legend className="fieldset-legend">Email</legend>
							<input
								id="email"
								type="email"
								autoComplete="email"
								placeholder="nama@email.com"
								className={`input w-full ${errors.email ? "input-error" : ""}`}
								aria-invalid={Boolean(errors.email)}
								{...register("email")}
							/>
							{errors.email && <p className="text-xs font-medium text-error">{errors.email.message}</p>}
						</fieldset>
					</div>

					<fieldset className="fieldset">
						<legend className="fieldset-legend">No. HP (opsional)</legend>
						<input
							id="phone"
							type="tel"
							inputMode="numeric"
							autoComplete="tel"
							placeholder="08xx xxxx xxxx"
							className={`input w-full ${errors.phone ? "input-error" : ""}`}
							aria-invalid={Boolean(errors.phone)}
							{...register("phone")}
						/>
						{errors.phone && <p className="text-xs font-medium text-error">{errors.phone.message}</p>}
					</fieldset>

					<fieldset className="fieldset">
						<legend className="fieldset-legend">Password</legend>
						<input
							id="password"
							type="password"
							autoComplete="new-password"
							placeholder="Masukkan password"
							className={`input w-full ${errors.password ? "input-error" : ""}`}
							aria-invalid={Boolean(errors.password)}
							{...register("password")}
						/>
						{errors.password && <p className="text-xs font-medium text-error">{errors.password.message}</p>}
					</fieldset>

					<fieldset className="fieldset">
						<legend className="fieldset-legend">Konfirmasi Password</legend>
						<input
							id="password_confirmation"
							type="password"
							autoComplete="new-password"
							placeholder="Ulangi password"
							className={`input w-full ${errors.password_confirmation ? "input-error" : ""}`}
							aria-invalid={Boolean(errors.password_confirmation)}
							{...register("password_confirmation")}
						/>
						{errors.password_confirmation && <p className="text-xs font-medium text-error">{errors.password_confirmation.message}</p>}
					</fieldset>

					<div className="flex flex-col gap-1">
						<label htmlFor="agree" className="flex items-start gap-2 text-sm text-secondary">
							<input
								id="agree"
								type="checkbox"
								className={`checkbox checkbox-primary ${errors.agree ? "checkbox-error" : ""}`}
								aria-invalid={Boolean(errors.agree)}
								{...register("agree")}
							/>
							<span>
								Saya setuju dengan{" "}
								<Link to="/terms" className="link link-primary font-semibold">
									Syarat &amp; Ketentuan
								</Link>{" "}
								Courtify.
							</span>
						</label>
						{errors.agree && <p className="text-xs font-medium text-error">{errors.agree.message}</p>}
					</div>

					<button type="submit" className="btn btn-primary w-full" disabled={loading}>
						{loading && <span className="loading loading-spinner loading-xs"></span>}
						{loading ? "Memproses..." : "Daftar"}
					</button>
				</form>

				<p className="text-center text-sm text-secondary">
					Sudah punya akun?{" "}
					<Link to="/login" className="link link-primary font-semibold">
						Masuk
					</Link>
				</p>
			</div>
		</div>
	);
};

export default RegisterPage;
