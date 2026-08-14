import { Facebook, Globe, Instagram, Linkedin, Youtube } from "lucide-react";

const ICONS = {
  Instagram,
  LinkedIn: Linkedin,
  Facebook,
  YouTube: Youtube,
};

export default function PlatformTag({ platform, className = "" }) {
  const Icon = ICONS[platform] ?? Globe;
  return (
    <span className={`inline-flex items-center gap-2 text-sm text-foreground ${className}`}>
      <Icon className="size-4 text-muted-foreground" strokeWidth={1.75} />
      {platform}
    </span>
  );
}
