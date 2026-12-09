import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { MdOutlineSupportAgent } from "react-icons/md";
import { useChatSession } from "../../hooks";
import ChatPanel from "./ChatPanel";

const CHAT_PATHS = new Set(["/", "/venues"]);

const isChatPage = (pathname) => CHAT_PATHS.has(pathname) || /^\/venues\/[^/]+\/?$/.test(pathname);

const ChatWidgetLauncher = () => {
	const [open, setOpen] = useState(false);
	const fabRef = useRef(null);
	const hasOpenedRef = useRef(false);
	const { messages, sending, error, canRetry, send, retry, reset } = useChatSession();

	useEffect(() => {
		if (open) {
			hasOpenedRef.current = true;
			return;
		}

		if (hasOpenedRef.current) {
			hasOpenedRef.current = false;
			fabRef.current?.focus();
		}
	}, [open]);

	const handleClose = () => setOpen(false);

	if (open) {
		return (
			<ChatPanel
				id="chat-panel"
				messages={messages}
				sending={sending}
				error={error}
				canRetry={canRetry}
				onSend={send}
				onRetry={retry}
				onReset={reset}
				onClose={handleClose}
			/>
		);
	}

	return (
		<button
			ref={fabRef}
			type="button"
			className="btn btn-primary btn-circle fixed right-4 bottom-24 z-40 size-14 shadow-lg md:right-6 md:bottom-6"
			aria-label="Buka asisten AI Courtify"
			aria-controls="chat-panel"
			onClick={() => setOpen(true)}
		>
			<MdOutlineSupportAgent className="size-7" aria-hidden="true" />
		</button>
	);
};

const ChatWidget = () => {
	const { pathname } = useLocation();

	if (!isChatPage(pathname)) return null;

	return <ChatWidgetLauncher key={pathname} />;
};

export default ChatWidget;
