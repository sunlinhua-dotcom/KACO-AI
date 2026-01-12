import clsx from 'clsx';
import { Bot, User } from 'lucide-react';

interface Message {
    role: 'user' | 'assistant' | 'system' | 'data';
    content: string;
    id: string;
}

export function MessageBubble({ message }: { message: Message }) {
    const isUser = message.role === 'user';

    return (
        <div
            className={clsx(
                "flex w-full gap-3 py-4 animate-in fade-in slide-in-from-bottom-4 duration-300",
                isUser ? "flex-row-reverse" : "flex-row"
            )}
        >
            <div
                className={clsx(
                    "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm",
                    isUser ? "bg-gray-900 text-white" : "bg-emerald-100 text-emerald-700"
                )}
            >
                {isUser ? <User size={16} /> : <Bot size={16} />}
            </div>

            <div
                className={clsx(
                    "flex flex-col max-w-[85%] md:max-w-[70%] space-y-1",
                    isUser ? "items-end" : "items-start"
                )}
            >
                <div
                    className={clsx(
                        "rounded-2xl px-5 py-3 shadow-sm text-sm md:text-base leading-relaxed whitespace-pre-wrap",
                        isUser
                            ? "bg-gray-900 text-white rounded-tr-sm"
                            : "bg-white border border-gray-100 text-gray-800 rounded-tl-sm"
                    )}
                >
                    {message.content}
                </div>
                {!isUser && (
                    <span className="text-xs text-gray-400 ml-1">KACO 智能助手</span>
                )}
            </div>
        </div>
    );
}
