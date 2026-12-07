import type { LucideIcon } from 'lucide-react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  AtSign,
  BadgeCheck,
  ChartColumn,
  ChartNoAxesCombined,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Clock3,
  Headset,
  Languages,
  LayoutDashboard,
  LockKeyhole,
  Mail,
  MapPin,
  Megaphone,
  Menu,
  MessagesSquare,
  Moon,
  Network,
  PanelsTopLeft,
  Phone,
  Plus,
  Search,
  Share2,
  SlidersHorizontal,
  Star,
  Sun,
  TrendingUp,
  UsersRound,
  Workflow,
  X,
} from 'lucide-react';

export type SiteIconName =
  | 'close'
  | 'check_circle'
  | 'arrow_back'
  | 'arrow_forward'
  | 'lock'
  | 'verified'
  | 'location_on'
  | 'mail'
  | 'call'
  | 'schedule'
  | 'translate'
  | 'arrow_drop_down'
  | 'light_mode'
  | 'dark_mode'
  | 'arrow_outward'
  | 'menu'
  | 'hub'
  | 'headset'
  | 'watch_later'
  | 'chevron_left'
  | 'chevron_right'
  | 'search'
  | 'insights'
  | 'alternate_email'
  | 'share'
  | 'polyline'
  | 'web'
  | 'campaign'
  | 'forum'
  | 'groups'
  | 'trending_up'
  | 'tune'
  | 'assessment'
  | 'dashboard'
  | 'star'
  | 'add'
  | 'support_agent';

const icons: Record<SiteIconName, LucideIcon> = {
  close: X,
  check_circle: CircleCheck,
  arrow_back: ArrowLeft,
  arrow_forward: ArrowRight,
  lock: LockKeyhole,
  verified: BadgeCheck,
  location_on: MapPin,
  mail: Mail,
  call: Phone,
  schedule: Clock3,
  translate: Languages,
  arrow_drop_down: ChevronDown,
  light_mode: Sun,
  dark_mode: Moon,
  arrow_outward: ArrowUpRight,
  menu: Menu,
  hub: Network,
  headset: Headset,
  watch_later: Clock3,
  chevron_left: ChevronLeft,
  chevron_right: ChevronRight,
  search: Search,
  insights: ChartNoAxesCombined,
  alternate_email: AtSign,
  share: Share2,
  polyline: Workflow,
  web: PanelsTopLeft,
  campaign: Megaphone,
  forum: MessagesSquare,
  groups: UsersRound,
  trending_up: TrendingUp,
  tune: SlidersHorizontal,
  assessment: ChartColumn,
  dashboard: LayoutDashboard,
  star: Star,
  add: Plus,
  support_agent: Headset,
};

interface SiteIconProps {
  name: SiteIconName;
  className?: string;
}

export const SiteIcon: React.FC<SiteIconProps> = ({ name, className }) => {
  const Icon = icons[name];

  return (
    <Icon
      aria-hidden="true"
      className={`inline-block h-[1em] w-[1em] shrink-0 align-middle ${className ?? ''}`}
      fill={name === 'star' ? 'currentColor' : 'none'}
    />
  );
};
