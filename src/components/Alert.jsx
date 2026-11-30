const Alert = ({ variant = "info", children }) => {
	return (
		<div role="alert" className={`alert alert-soft alert-${variant}`}>
			{children}
		</div>
	);
};

export default Alert;
