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
      className={`rounded-full border-2 border-[#EFEAFD] text-[#EFEAFD] font-medium uppercase tracking-widest px-8 py-3 sm:px-10 sm:py-3.5 text-sm sm:text-base whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-200 hover:bg-[#EFEAFD]/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4BFFF] ${className}`}
    >
      {label}
    </button>
  );
}
