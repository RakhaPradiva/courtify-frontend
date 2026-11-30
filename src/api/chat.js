import apiClient from "./client";

export const chatApi = {
	sendMessage(messages, config = {}) {
		const sanitizedMessages = messages
			.filter((msg) => msg.role === "user" || msg.role === "assistant")
			.slice(-10)
			.map(({ role, content }) => ({ role, content }));

		return apiClient.post("/chat", { messages: sanitizedMessages }, config);
	},
};
