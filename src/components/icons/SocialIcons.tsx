import { forwardRef } from "react";

interface IconProps {
  size?: number | string;
  color?: string;
  className?: string;
  [key: string]: any;
}

export const YoutubeIcon = forwardRef<SVGSVGElement, IconProps>(
  ({ size = 24, color = "currentColor", className, ...rest }, ref) => (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} {...rest}>
      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
      <path d="m10 15 5-3-5-3z" />
    </svg>
  )
);
YoutubeIcon.displayName = "YoutubeIcon";

export const TikTokIcon = forwardRef<SVGSVGElement, IconProps>(
  ({ size = 24, color = "currentColor", className, ...rest }, ref) => (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} {...rest}>
      <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
    </svg>
  )
);
TikTokIcon.displayName = "TikTokIcon";

export const InstagramIcon = forwardRef<SVGSVGElement, IconProps>(
  ({ size = 24, color = "currentColor", className, ...rest }, ref) => (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} {...rest}>
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  )
);
InstagramIcon.displayName = "InstagramIcon";

export const XTwitterIcon = forwardRef<SVGSVGElement, IconProps>(
  ({ size = 24, color = "currentColor", className, ...rest }, ref) => (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} {...rest}>
      <path d="m3 21 7.5-7.5M21 3l-7.5 7.5M3 21 12 3M21 3l-9 18" />
    </svg>
  )
);
XTwitterIcon.displayName = "XTwitterIcon";

export const FacebookIcon = forwardRef<SVGSVGElement, IconProps>(
  ({ size = 24, color = "currentColor", className, ...rest }, ref) => (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} {...rest}>
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  )
);
FacebookIcon.displayName = "FacebookIcon";

export const RedditIcon = forwardRef<SVGSVGElement, IconProps>(
  ({ size = 24, color = "currentColor", className, ...rest }, ref) => (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} {...rest}>
      <circle cx="12" cy="14" r="7" />
      <path d="M19 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" />
      <path d="M12 7V3" />
      <path d="M9 17c1 1 4 1 6 0" />
      <circle cx="9.5" cy="13.5" r=".5" fill={color} stroke="none" />
      <circle cx="14.5" cy="13.5" r=".5" fill={color} stroke="none" />
    </svg>
  )
);
RedditIcon.displayName = "RedditIcon";

export const VimeoIcon = forwardRef<SVGSVGElement, IconProps>(
  ({ size = 24, color = "currentColor", className, ...rest }, ref) => (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} {...rest}>
      <path d="M2 8c0 6 8 14 12 14 5 0 8-6 8-11 0-4-2-6-4-6s-3 2-3 5c0-3-1-5-3-5s-4 2-4 6" />
    </svg>
  )
);
VimeoIcon.displayName = "VimeoIcon";

export const SoundCloudIcon = forwardRef<SVGSVGElement, IconProps>(
  ({ size = 24, color = "currentColor", className, ...rest }, ref) => (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} {...rest}>
      <path d="M2 17v-3" />
      <path d="M5 17v-5" />
      <path d="M8 17V8" />
      <path d="M11 17V6" />
      <path d="M14 17V4" />
      <path d="M17 17v-6a3 3 0 0 1 3-3h1a3 3 0 0 1 3 3v3a3 3 0 0 1-3 3h-4" />
    </svg>
  )
);
SoundCloudIcon.displayName = "SoundCloudIcon";
