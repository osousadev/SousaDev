export interface LiveProjectButtonProps {
  onClick?: () => void;
  label?: string;
  className?: string;
}

export function LiveProjectButton({
  onClick,
  label = 'Live Project',
  className = '',
}: LiveProjectButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-[44px] inline-flex items-center justify-center rounded-full border-2 border-[#EFEAFD] text-[#EFEAFD] font-medium uppercase tracking-widest px-6 py-2.5 sm:px-8 sm:py-3 text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-200 hover:bg-[#EFEAFD]/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4BFFF] ${className}`}
    >
      {label}
    </button>
  );
}
