export interface ContactButtonProps {
  onClick?: () => void;
  label?: string;
  className?: string;
}

export function ContactButton({
  onClick,
  label = 'Contact Me',
  className = '',
}: ContactButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`contact-button-surface min-h-[44px] inline-flex items-center justify-center rounded-full text-[#0A0614] font-medium uppercase tracking-widest px-7 py-3 sm:px-10 sm:py-3.5 md:px-12 md:py-4 text-xs sm:text-sm md:text-base whitespace-nowrap shrink-0 cursor-pointer transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4BFFF] ${className}`}
    >
      {label}
    </button>
  );
}
