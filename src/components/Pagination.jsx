const Pagination = ({ currentPage, lastPage, onPageChange }) => {
	if (lastPage <= 1) return null;

	return (
		<div className="join">
			<button
				type="button"
				className="join-item btn"
				disabled={currentPage <= 1}
				onClick={() => onPageChange(currentPage - 1)}
			>
				«
			</button>
			<button type="button" className="join-item btn btn-active">
				{currentPage} / {lastPage}
			</button>
			<button
				type="button"
				className="join-item btn"
				disabled={currentPage >= lastPage}
				onClick={() => onPageChange(currentPage + 1)}
			>
				»
			</button>
		</div>
	);
};

export default Pagination;
