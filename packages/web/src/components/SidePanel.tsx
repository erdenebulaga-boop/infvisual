import React, { useEffect, useRef } from 'react';

interface SidePanelProps {
  children: React.ReactNode;
  onClose: () => void;
  width?: string;
}

export const SidePanel: React.FC<SidePanelProps> = ({
  children,
  onClose,
  width = 'w-96',
}) => {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleBackdropMouseDown = (e: React.MouseEvent) => {
    // Only close when clicking directly on the backdrop, not on panel content
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/20"
      onMouseDown={handleBackdropMouseDown}
    >
      <div
        ref={panelRef}
        className={`absolute right-0 top-0 h-full ${width} bg-dark-card border-l border-dark-border shadow-2xl flex flex-col`}
        onMouseDown={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
};
