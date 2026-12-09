import { useState } from "react";
import { FiSend } from "react-icons/fi";

const MAX_MESSAGE_LENGTH = 500;

const ChatComposer = ({ disabled, onSend, autoFocus = false }) => {
	const [value, setValue] = useState("");
	const trimmedValue = value.trim();
	const canSend = !disabled && trimmedValue.length > 0;

	const handleSubmit = (event) => {
		event.preventDefault();
		if (!canSend) return;

		setValue("");
		void onSend(trimmedValue);
	};

	const handleKeyDown = (event) => {
		if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
			event.preventDefault();
			event.currentTarget.form?.requestSubmit();
		}
	};

	return (
		<form onSubmit={handleSubmit} className="border-t border-base-300 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:pb-3">
			<label htmlFor="chat-message-input" className="sr-only">
				Tulis pertanyaan untuk asisten
			</label>
			<div className="flex items-end gap-2">
				<textarea
					id="chat-message-input"
					rows={1}
					maxLength={MAX_MESSAGE_LENGTH}
					value={value}
					onChange={(event) => setValue(event.target.value)}
					onKeyDown={handleKeyDown}
					placeholder="Tulis pertanyaan..."
					disabled={disabled}
					autoFocus={autoFocus}
					className="textarea textarea-bordered max-h-24 min-h-11 w-full resize-none py-2 leading-snug"
				/>
				<button type="submit" className="btn btn-primary btn-square shrink-0" disabled={!canSend} aria-label="Kirim pertanyaan">
					<FiSend aria-hidden="true" />
				</button>
			</div>
			<p className="mt-1 text-right text-xs text-base-content/50">
				{value.length}/{MAX_MESSAGE_LENGTH}
			</p>
		</form>
	);
};

export default ChatComposer;
