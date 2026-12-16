import type { SVGProps } from 'react';

export function BlossomIcon({ className = 'w-5 h-5', ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path
        d="M12 3.5C13.8 3.5 14.9 5.5 14.1 7.3C15.9 6.5 18 7.6 18 9.5C18 11.3 16 12.4 14.2 11.7C15.9 12.6 16.5 14.8 15.2 16.3C13.9 17.8 11.7 17.3 11.2 15.5C10.7 17.3 8.5 17.8 7.2 16.3C5.9 14.8 6.5 12.6 8.2 11.7C6.4 12.4 4.4 11.3 4.4 9.5C4.4 7.6 6.5 6.5 8.3 7.3C7.5 5.5 8.6 3.5 10.4 3.5C11 3.5 11.5 3.7 12 4.1C12.5 3.7 13 3.5 12 3.5Z"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="11.2" cy="10.4" r="1.4" fill="currentColor" />
    </svg>
  );
}

export function SparkleStarIcon({ className = 'w-4 h-4', ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M10 1.5L11.9 7.1L17.5 9L11.9 10.9L10 16.5L8.1 10.9L2.5 9L8.1 7.1L10 1.5Z" />
    </svg>
  );
}

export function HeartOutlineIcon({ className = 'w-4 h-4', ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M10 17.25C9.7 17.25 9.4 17.13 9.18 16.91C4.5 12.66 2.5 10.22 2.5 7.25C2.5 4.78 4.42 2.85 6.85 2.85C8.18 2.85 9.44 3.48 10 4.39C10.56 3.48 11.82 2.85 13.15 2.85C15.58 2.85 17.5 4.78 17.5 7.25C17.5 10.22 15.5 12.66 10.82 16.91C10.6 17.13 10.3 17.25 10 17.25Z" />
    </svg>
  );
}
