import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { loginSchema } from "../../lib/schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "../../contexts";
import { mapServerErrorsToForm, useMutation } from "../../hooks";
import { getDefaultHomeByRole } from "../../routes/guards";
import logoBrand from "../../assets/courtify-logo-brand.png";
import Alert from "../../components/Alert";

const LoginPage = () => {
	const navigate = useNavigate();
	const location = useLocation();
	const { login } = useAuth();

	const {
		register,
		handleSubmit,
		setError,
		formState: { errors },
	} = useForm({
		resolver: zodResolver(loginSchema),
		defaultValues: {
			email: "",
			password: "",
		},
	});

	const { run, loading, error } = useMutation(login);

	const onSubmit = async (values) => {
		const result = await run(values);
		if (!result.ok) {
			if (result.error?.status === 422 && result.error?.errors) {
				mapServerErrorsToForm(result.error.errors, setError);
			}
			return;
		}

		const redirectTo = location.state?.from?.pathname || getDefaultHomeByRole(result.data);
		navigate(redirectTo, { replace: true });
	};

	return (
		<div className="card bg-base-100 border border-base-300 shadow-sm">
			<div className="card-body gap-6 p-8">
				<header className="flex flex-col gap-6">
					<img src={logoBrand} alt="Courtify" className="self-center" width={250} height={300} />
					<div className="space-y-1">
						<h1 className="text-2xl font-bold tracking-tight">Masuk ke Courtify</h1>
						<p className="text-sm text-secondary">Kelola jadwal dan booking lapangan timmu.</p>
					</div>
				</header>

				{error && error.status !== 422 && (
					<Alert variant="error" className="text-sm">
						{error.message}
					</Alert>
				)}

				<form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
					<fieldset className="fieldset">
						<legend className="fieldset-legend">Email</legend>
						<input
							id="email"
							type="email"
							autoComplete="email"
							placeholder="nama@email.com"
							className={`input w-full ${errors.email ? "input-error" : ""}`}
							{...register("email")}
						/>
						{errors.email && <p className="text-xs font-medium text-error">{errors.email.message}</p>}
					</fieldset>

					<fieldset className="fieldset">
						<legend className="fieldset-legend">Password</legend>
						<input
							id="password"
							type="password"
							autoComplete="current-password"
							placeholder="Masukkan password"
							className={`input w-full ${errors.password ? "input-error" : ""}`}
							{...register("password")}
						/>
						{errors.password && <p className="text-xs font-medium text-error">{errors.password.message}</p>}
					</fieldset>

					<button type="submit" className="btn btn-primary w-full" disabled={loading}>
						{loading && <span className="loading loading-spinner loading-xs"></span>}
						{loading ? "Memproses..." : "Masuk"}
					</button>
				</form>

				<p className="text-center text-sm text-secondary">
					Belum punya akun?{" "}
					<Link to="/register" className="link link-primary font-semibold">
						Daftar
					</Link>
				</p>
			</div>
		</div>
	);
};

export default LoginPage;
