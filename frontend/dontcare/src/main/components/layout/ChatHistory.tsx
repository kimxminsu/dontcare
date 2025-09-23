interface ChatItem {
  id: string | number;
  title: string;
  isActive: boolean;
}

interface ChatSection {
  title: string;
  items: ChatItem[];
}

interface ChatHistoryProps {
  chatHistory: ChatSection[];
}

export function ChatHistory({ chatHistory }: ChatHistoryProps) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3 md:px-4 md:py-4">
      {chatHistory.map((section, index) => (
        <div key={index} className="mb-4 md:mb-6">
          <div className="mb-1.5 px-1.5 text-xs font-semibold uppercase tracking-wide text-text-muted md:mb-2 md:px-2">
            {section.title}
          </div>
          {section.items.map((item) => (
            <div
              key={item.id}
              className={`mb-0.5 cursor-pointer overflow-hidden text-ellipsis whitespace-nowrap rounded-md px-2.5 py-2 text-xs transition-all duration-200 md:px-3 md:py-2.5 md:text-sm ${
                item.isActive
                  ? 'bg-bg-tertiary text-text-primary'
                  : 'text-text-secondary hover:bg-bg-tertiary hover:text-text-primary'
              }`}
            >
              {item.title}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}