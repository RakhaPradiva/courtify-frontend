const Alert = ({ variant = "info", children, className }) => {
	return (
		<div role="alert" className={`alert alert-soft alert-${variant} ${className}`}>
			{children}
		</div>
	);
};

export default Alert;
