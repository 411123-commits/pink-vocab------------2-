import { ArrowLeft } from 'lucide-react';
import { BlossomIcon } from './Decorations';

interface PageHeaderProps {
  title: string;
  description: string;
  onBackHome: () => void;
  rightSlot?: React.ReactNode;
}

export function PageHeader({
  title,
  description,
  onBackHome,
  rightSlot,
}: PageHeaderProps) {
  return (
    <div className="mb-8 pb-6 border-b border-[#F3DCE6] flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-2">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#745F6E] hover:text-[#D94E82] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D94E82] rounded-lg px-1 py-0.5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>返回首頁</span>
        </button>

        <div className="flex items-center gap-2.5">
          <BlossomIcon className="w-6 h-6 text-[#D94E82] shrink-0" />
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#382834] tracking-tight">
            {title}
          </h1>
        </div>
        <p className="text-sm sm:text-base text-[#745F6E] max-w-2xl leading-relaxed">
          {description}
        </p>
      </div>

      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </div>
  );
}
