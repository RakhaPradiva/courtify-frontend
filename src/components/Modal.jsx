const Modal = ({ open, onClose, title, children }) => {
	if (!open) return null;

	return (
		<dialog className="modal modal-open">
			<div className="modal-box">
				<h3 className="text-lg font-bold">{title}</h3>
				<div className="py-4">{children}</div>
				<div className="modal-action">
					<button type="button" className="btn" onClick={onClose}>
						Tutup
					</button>
				</div>
			</div>
		</dialog>
	);
};

export default Modal;
