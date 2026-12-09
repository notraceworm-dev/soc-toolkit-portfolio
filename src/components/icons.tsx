import { ICONS } from "./iconMap";
import { UserRound } from "lucide-react";

export function AppIcon({
  name,
  size = 20,
  className,
}: {
  name: string;
  size?: number;
  className?: string;
}) {
  const Icon = ICONS[name] ?? UserRound;
  return <Icon size={size} className={className} aria-hidden="true" />;
}
