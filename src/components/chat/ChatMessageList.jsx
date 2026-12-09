import { useEffect, useRef } from "react";
import { FiAlertCircle } from "react-icons/fi";
import ChatMessageContent from "./ChatMessageContent";

const SOURCE_META = {
	live: { label: "AI", className: "badge-soft badge-success", description: "Dijawab oleh model AI" },
	fallback: { label: "FAQ", className: "badge-soft badge-neutral", description: "Dijawab dari FAQ lokal" },
};

const ChatMessageList = ({ messages, sending, errorMessage, canRetry, onRetry }) => {
	const endRef = useRef(null);

	useEffect(() => {
		const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		endRef.current?.scrollIntoView({ block: "end", behavior: reduceMotion ? "auto" : "smooth" });
	}, [messages.length, sending, errorMessage]);

	return (
		<div
			className="flex-1 space-y-3 overflow-y-auto px-4 py-3"
			role="log"
			aria-live="polite"
			aria-relevant="additions text"
			aria-label="Percakapan dengan asisten"
		>
			{messages.length === 0 && !sending && (
				<div className="rounded-box bg-base-200 p-3 text-sm">
					<p className="font-semibold text-base-content">Halo, saya asisten Courtify.</p>
					<p className="mt-1 text-base-content/70">
						Tanya soal venue, harga, jadwal 7 hari ke depan, atau cara booking. Jawaban bisa kurang tepat, jadi cek detail
						venue sebelum memesan.
					</p>
				</div>
			)}

			{messages.map((message) => {
				const isUser = message.role === "user";
				const sourceMeta = isUser ? null : SOURCE_META[message.source];

				return (
					<div key={message.id} className={`chat ${isUser ? "chat-end" : "chat-start"}`}>
						<div className="chat-header mb-1 flex items-center gap-2 text-xs text-base-content/60">
							<span>{isUser ? "Kamu" : "Asisten Courtify"}</span>
							{sourceMeta && (
								<span className={`badge badge-xs ${sourceMeta.className}`} title={sourceMeta.description}>
									{sourceMeta.label}
								</span>
							)}
						</div>
						<div
							className={`chat-bubble ${
								isUser ? "chat-bubble-primary" : "bg-base-200 text-base-content"
							}`}
						>
							<ChatMessageContent content={message.content} />
						</div>
					</div>
				);
			})}

			{sending && (
				<div className="chat chat-start">
					<div className="chat-header mb-1 text-xs text-base-content/60">Asisten Courtify</div>
					<div className="chat-bubble bg-base-200 text-base-content" aria-label="Asisten sedang mengetik">
						<span className="loading loading-dots loading-sm" aria-hidden="true" />
					</div>
				</div>
			)}

			{errorMessage && (
				<div role="alert" className="alert alert-soft alert-error items-start gap-2 p-3 text-sm">
					<FiAlertCircle className="mt-0.5 shrink-0" aria-hidden="true" />
					<div className="min-w-0">
						<p>{errorMessage}</p>
						{canRetry && (
							<button type="button" className="btn btn-error btn-xs mt-2" onClick={onRetry}>
								Coba lagi
							</button>
						)}
					</div>
				</div>
			)}

			<div ref={endRef} aria-hidden="true" />
		</div>
	);
};

export default ChatMessageList;
