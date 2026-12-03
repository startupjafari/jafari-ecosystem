/**
 * The curated JAFARI UI icon set.
 *
 * Sites import UI icons from `@jafari/icons`, never from `lucide-react`
 * directly, so the set stays small, consistent and replaceable. The icons are
 * Lucide 1.x (ISC licence) re-exported under stable names; where Lucide renamed
 * an icon, the older, more familiar name is kept as an alias.
 *
 * Rules (BRAND_BOOK.md §8):
 * - 24-unit grid, outline style, round caps and joins, currentColor.
 * - Stroke 2 at 16–20 px; 1.75 at 24 px; 1.5 at 32 px and above
 *   (`strokeWidth` prop). Never mix stroke weights within one view.
 * - Icons are decorative by default (Lucide sets aria-hidden). An icon-only
 *   control gets its name from the control (`aria-label` on the button/link).
 * - An icon accompanies a label; it does not replace words in body copy.
 * - No emoji. No robot or brain icons: `Bot` and `Brain` are deliberately not
 *   exported (the brand forbids that imagery).
 * - Product symbols are not UI icons: use `ProductMark` for products.
 * - Need an icon that is not here? Add it to this file (one place, one name).
 */

export type { LucideIcon as Icon, LucideProps as IconProps } from 'lucide-react';

export { Github } from './github';

export {
  // Navigation and actions
  ArrowDown,
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Copy,
  Download,
  Ellipsis,
  ExternalLink,
  Link,
  Menu,
  Minus,
  Pause,
  Pin,
  Play,
  Plus,
  RefreshCw,
  Search,
  Upload,
  X,
  // Theme and display
  Contrast,
  Monitor,
  Moon,
  Sun,
  // Status and feedback
  CircleAlert,
  CircleCheck,
  CircleDashed,
  CircleX,
  Info,
  LoaderCircle,
  TriangleAlert,
  // Files and data
  Archive,
  Binary,
  Braces,
  Database,
  File,
  FileCode,
  FileText,
  Folder,
  FolderOpen,
  Hash,
  Image,
  History,
  Inbox,
  ScrollText,
  Table,
  Tag,
  // Infrastructure and compute
  Boxes,
  Box,
  Cable,
  CircuitBoard,
  Cloud,
  CloudOff,
  Container,
  Cpu,
  HardDrive,
  Layers,
  MemoryStick,
  Microchip,
  Network,
  Package,
  Plug,
  Router,
  Server,
  Waypoints,
  Wifi,
  // Development
  Code,
  CodeXml,
  Command,
  GitBranch,
  GitPullRequest,
  Keyboard,
  SquareTerminal,
  Terminal,
  Workflow,
  // Security
  Key,
  KeyRound,
  Lock,
  Shield,
  ShieldAlert,
  ShieldCheck,
  // Charts and measurement
  Activity,
  ChartArea,
  ChartBar,
  ChartColumn,
  ChartLine,
  ChartPie,
  ChartScatter,
  Gauge,
  Ruler,
  Scale,
  Sigma,
  Timer,
  TrendingUp,
  // Layout and content
  BookOpen,
  Blocks,
  Calendar,
  Clock,
  Columns2,
  Eye,
  Globe,
  House,
  Languages,
  LayoutGrid,
  Laptop,
  Palette,
  ScanSearch,
  Settings,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Split,
  Star,
  Type,
  Zap,
  Accessibility,
  Rocket,
  // People
  UserCog,
  Users,
  // Familiar aliases for icons Lucide 1.x renamed
  TriangleAlert as AlertTriangle,
  CircleCheck as CheckCircle2,
  CircleAlert as AlertCircle,
  CircleX as XCircle,
  LoaderCircle as Loader2,
  ChartLine as LineChart,
  ChartColumn as BarChart3,
  ChartBar as BarChartHorizontal,
  ChartArea as AreaChart,
  ChartPie as PieChart,
  ChartScatter as ScatterChart,
  CodeXml as Code2,
  Ellipsis as MoreHorizontal,
  // Suffixed names for icons that shadow DOM globals (Image, File)
  Image as ImageIcon,
  File as FileIcon,
  Link as LinkIcon,
} from 'lucide-react';
