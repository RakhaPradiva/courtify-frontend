import { useEffect } from "react";
import { FiRotateCcw, FiX } from "react-icons/fi";
import { describeChatError } from "../../hooks";
import ChatComposer from "./ChatComposer";
import ChatMessageList from "./ChatMessageList";

const ChatPanel = ({ id, messages, sending, error, canRetry, onSend, onRetry, onReset, onClose }) => {
	useEffect(() => {
		const handleKeyDown = (event) => {
			if (event.key === "Escape") {
				event.preventDefault();
				onClose();
			}
		};

		window.addEventListener("keydown", handleKeyDown);

		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [onClose]);

	return (
		<section
			id={id}
			role="dialog"
			aria-label="Asisten AI Courtify"
			className="fixed inset-0 z-60 flex flex-col bg-base-100 shadow-2xl md:inset-auto md:right-6 md:bottom-6 md:h-[min(34rem,calc(100dvh-3rem))] md:w-96 md:rounded-box md:border md:border-base-300"
		>
			<header className="flex items-center justify-between gap-2 border-b border-base-300 px-4 py-3">
				<div className="min-w-0">
					<h2 className="truncate text-base font-bold">Asisten Courtify</h2>
					<p className="truncate text-xs text-base-content/60">Venue, harga, jadwal, dan cara booking</p>
				</div>
				<div className="flex shrink-0 items-center gap-1">
					<button
						type="button"
						className="btn btn-ghost btn-sm btn-square"
						onClick={onReset}
						disabled={messages.length === 0 || sending}
						aria-label="Mulai percakapan baru"
						title="Mulai percakapan baru"
					>
						<FiRotateCcw aria-hidden="true" />
					</button>
					<button type="button" className="btn btn-ghost btn-sm btn-square" onClick={onClose} aria-label="Tutup asisten">
						<FiX aria-hidden="true" />
					</button>
				</div>
			</header>

			<ChatMessageList
				messages={messages}
				sending={sending}
				errorMessage={describeChatError(error)}
				canRetry={canRetry}
				onRetry={onRetry}
			/>

			<ChatComposer disabled={sending} onSend={onSend} autoFocus />
		</section>
	);
};

export default ChatPanel;
