import { useEffect, useState } from "react";
import { chatApi } from "../api";

const STORAGE_KEY = "courtify_chat_session";
const MAX_STORED_MESSAGES = 30;
const MAX_MESSAGE_LENGTH = 500;

const createMessageId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const isStoredMessage = (value) =>
	value !== null &&
	typeof value === "object" &&
	(value.role === "user" || value.role === "assistant") &&
	typeof value.content === "string" &&
	value.content.trim().length > 0;

const normalizeStoredMessage = (message) => ({
	id: typeof message.id === "string" && message.id ? message.id : createMessageId(),
	role: message.role,
	content: message.content,
	source: message.role === "assistant" && (message.source === "live" || message.source === "fallback") ? message.source : null,
});

const readStoredMessages = () => {
	try {
		const raw = sessionStorage.getItem(STORAGE_KEY);
		if (!raw) return [];

		const parsed = JSON.parse(raw);
		if (!Array.isArray(parsed)) return [];

		return parsed.filter(isStoredMessage).slice(-MAX_STORED_MESSAGES).map(normalizeStoredMessage);
	} catch {
		return [];
	}
};

const persistMessages = (messages) => {
	try {
		const payload = messages
			.slice(-MAX_STORED_MESSAGES)
			.map(({ id, role, content, source }) => ({ id, role, content, source }));
		sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
	} catch {
		// sessionStorage bisa diblokir; riwayat tetap tersedia di memori.
	}
};

export const describeChatError = (error) => {
	if (!error) return "";
	if (error.status === 429) return "Terlalu banyak pertanyaan. Tunggu sebentar lalu coba lagi.";
	if (error.status === 422) {
		const firstFieldMessage = Object.values(error.errors ?? {})
			.flat()
			.find((message) => typeof message === "string" && message.trim());
		return firstFieldMessage || error.message;
	}
	return error.message || "Asisten sedang tidak dapat dihubungi. Coba lagi.";
};

export const useChatSession = () => {
	const [messages, setMessages] = useState(readStoredMessages);
	const [sending, setSending] = useState(false);
	const [error, setError] = useState(null);

	useEffect(() => {
		persistMessages(messages);
	}, [messages]);

	const requestReply = async (conversation) => {
		setSending(true);
		setError(null);

		try {
			const response = await chatApi.sendMessage(conversation);
			const reply = response?.data?.reply;
			const source = response?.data?.source;

			if (typeof reply !== "string" || !reply.trim()) {
				setError({ status: 0, message: "Asisten tidak mengirim jawaban. Coba lagi." });
				return false;
			}

			setMessages((current) => [
				...current,
				{
					id: createMessageId(),
					role: "assistant",
					content: reply.trim(),
					source: source === "live" ? "live" : "fallback",
				},
			]);

			return true;
		} catch (caughtError) {
			setError(caughtError);
			return false;
		} finally {
			setSending(false);
		}
	};

	const send = async (rawContent) => {
		if (sending) return false;

		const content = String(rawContent ?? "").trim().slice(0, MAX_MESSAGE_LENGTH);
		if (!content) return false;

		const conversation = [
			...messages,
			{ id: createMessageId(), role: "user", content, source: null },
		];

		setMessages(conversation);
		return requestReply(conversation);
	};

	const retry = () => {
		if (sending || messages.length === 0 || messages[messages.length - 1].role !== "user") {
			return false;
		}

		return requestReply(messages);
	};

	const reset = () => {
		setMessages([]);
		setError(null);
	};

	return {
		messages,
		sending,
		error,
		canRetry: !sending && messages.length > 0 && messages[messages.length - 1].role === "user",
		send,
		retry,
		reset,
	};
};
