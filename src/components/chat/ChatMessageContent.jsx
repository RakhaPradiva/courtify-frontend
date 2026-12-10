const INLINE_TOKEN_PATTERN = /(\*\*[^*\n]+\*\*|`[^`\n]+`)/g;
const LIST_MARKER_PATTERN = /^\s*(?:[-*•]|\d+[.)])\s+(.*)$/;
const HEADING_PATTERN = /^\s*#{1,6}\s+(.*)$/;

const renderInline = (text) =>
	text.split(INLINE_TOKEN_PATTERN).map((part, index) => {
		if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
			return <strong key={`strong-${index}`}>{part.slice(2, -2)}</strong>;
		}

		if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
			return (
				<code key={`code-${index}`} className="rounded bg-base-300 px-1 py-0.5 text-xs">
					{part.slice(1, -1)}
				</code>
			);
		}

		return part;
	});

const buildBlocks = (content) => {
	const blocks = [];
	let listItems = [];

	const flushList = () => {
		if (listItems.length === 0) return;
		blocks.push(
			<ul key={`list-${blocks.length}`} className="list-disc space-y-1 pl-4">
				{listItems}
			</ul>,
		);
		listItems = [];
	};

	content.split("\n").forEach((line, index) => {
		const listMatch = line.match(LIST_MARKER_PATTERN);

		if (listMatch) {
			listItems.push(<li key={`item-${index}`}>{renderInline(listMatch[1])}</li>);
			return;
		}

		flushList();

		if (line.trim().length === 0) {
			blocks.push(<div key={`spacer-${index}`} className="h-1" aria-hidden="true" />);
			return;
		}

		const headingMatch = line.match(HEADING_PATTERN);

		if (headingMatch) {
			blocks.push(
				<p key={`heading-${index}`} className="font-semibold">
					{renderInline(headingMatch[1])}
				</p>,
			);
			return;
		}

		blocks.push(<p key={`line-${index}`}>{renderInline(line)}</p>);
	});

	flushList();

	return blocks;
};

const ChatMessageContent = ({ content }) => <div className="space-y-1.5 wrap-break-word">{buildBlocks(content)}</div>;

export default ChatMessageContent;
