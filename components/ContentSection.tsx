
import React from 'react';

interface ContentSectionProps {
  title: string;
  content: React.ReactNode;
  isLoading: boolean;
  loadingText: string;
  actionButton: React.ReactNode;
  isVisible: boolean;
}

const ContentSection: React.FC<ContentSectionProps> = ({ title, content, isLoading, loadingText, actionButton, isVisible }) => {
  return (
    <div className="w-full">
      {actionButton}
      {isLoading && <div className="mt-2 text-sm text-[#A06A3A] font-medium">{loadingText}</div>}
      {isVisible && (
        <div className="mt-2 p-4 bg-[#4D2C2C] text-[#E1AF6A] rounded-lg border-2 border-dashed border-[#7D5A5A] text-left">
          <strong className="block mb-2 text-white">{title}:</strong>
          <div className="whitespace-pre-wrap text-sm max-h-64 overflow-y-auto p-2 bg-[#5C3A3A] rounded-md scrollbar-thin">
              {content}
          </div>
        </div>
      )}
    </div>
  );
};

export default ContentSection;
