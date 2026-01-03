
import React from 'react';
import { Message } from '../types';

interface MessageBoxProps {
  messages: Message[];
  onDismiss: (id: number) => void;
}

const MessageBox: React.FC<MessageBoxProps> = ({ messages, onDismiss }) => {
  if (messages.length === 0) {
    return null;
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-3 w-80">
      {messages.map((msg) => {
        const baseClasses = 'p-4 rounded-lg shadow-lg text-sm font-medium relative transition-opacity duration-300';
        const colorClasses = msg.type === 'error'
          ? 'bg-[#F8D7DA] text-[#721C24] border border-[#f5c6cb]'
          : 'bg-[#FFF3CD] text-[#664D03] border border-[#ffeeba]';

        return (
          <div key={msg.id} className={`${baseClasses} ${colorClasses}`}>
            <p>{msg.text}</p>
            <button
              onClick={() => onDismiss(msg.id)}
              className="absolute top-1 right-1 text-lg leading-none p-1 rounded-full hover:bg-black/10"
              aria-label="Dismiss"
            >
              &times;
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default MessageBox;
