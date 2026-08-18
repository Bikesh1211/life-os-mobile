import type { LucideIcon } from "lucide-react-native";
import {
  LayoutDashboard,
  Trophy,
  PenSquare,
  Book,
  Calendar,
  Hourglass,
  Repeat2,
  ListTodo,
  Clock,
  Brain,
  Lightbulb,
  BarChart3,
  GraduationCap,
  BookOpen,
  Music2,
  Clapperboard,
  Rss,
  Coins,
  Package,
  Shirt,
  Laptop,
  Backpack,
  Wrench,
  ShoppingCart,
  Heart,
  Activity,
  Sun,
  Moon,
  Scissors,
  Plane,
  Target,
  Eye,
  Scale,
  Users,
  ShieldCheck,
  Compass,
  Star,
  Briefcase,
  Settings,
  LogOut,
  User,
  Search,
  Notebook,
  FileText,
  Flame,
  Menu,
  Zap,
  History,
  Home,
} from "lucide-react-native";

export type NavItem = {
  label: string;
  route: string;
  description: string;
  icon: LucideIcon;
  featureId: string;
  children?: NavItem[];
};

export type NavGroup = {
  label: string;
  items: NavItem[];
};

export function findNavItemByFeatureId(featureId: string): NavItem | undefined {
  for (const group of navigation) {
    for (const item of group.items) {
      if (item.featureId === featureId) return item;
      if (item.children) {
        const child = item.children.find((c) => c.featureId === featureId);
        if (child) return child;
      }
    }
  }
  return undefined;
}

export const navigation: NavGroup[] = [
  {
    label: "Favorites",
    items: [],
  },

  {
    label: "Overview",
    items: [
      {
        label: "Dashboard",
        route: "/",
        description: "Overview of your life",
        icon: LayoutDashboard,
        featureId: "dashboard",
      },
      {
        label: "Gamification",
        route: "/gamification",
        description: "XP, levels, achievements & badges",
        icon: Trophy,
        featureId: "gamification",
      },
    ],
  },

  {
    label: "Daily Life",
    items: [
      {
        label: "Quick Notes",
        route: "/notes",
        description: "Capture ideas fast",
        icon: PenSquare,
        featureId: "quick_note",
      },
      {
        label: "Journal",
        route: "/journal",
        description: "Daily journal & reflection",
        icon: Book,
        featureId: "journal",
      },
      {
        label: "Calendar",
        route: "/calendar",
        description: "Your schedule",
        icon: Calendar,
        featureId: "calendar",
      },
      {
        label: "Countdown",
        route: "/countdown",
        description: "Event countdowns & anticipation",
        icon: Hourglass,
        featureId: "countdown",
      },
      {
        label: "Routines",
        route: "/routines",
        description: "Daily schedules & routines",
        icon: Repeat2,
        featureId: "routines",
      },
      {
        label: "Timeline",
        route: "/timeline",
        description: "Life timeline & activity history",
        icon: History,
        featureId: "timeline",
      },
      {
        label: "Tasks",
        route: "/tasks",
        description: "Manage your tasks",
        icon: ListTodo,
        featureId: "tasks",
      },
      {
        label: "Time",
        route: "/time",
        description: "Time tracking & productivity",
        icon: Clock,
        featureId: "time",
      },
    ],
  },

  {
    label: "Knowledge & Creation",
    items: [
      {
        label: "Brain",
        route: "/brain",
        description: "Knowledge management",
        icon: Brain,
        featureId: "brain",
        children: [
          {
            label: "Ideas",
            route: "/brain",
            description: "Idea board",
            icon: Lightbulb,
            featureId: "ideas",
          },
          {
            label: "Graph View",
            route: "/brain/graph-view",
            description: "Knowledge graph",
            icon: BarChart3,
            featureId: "graph_view",
          },
        ],
      },
      {
        label: "Knowledge Vault",
        route: "/knowledge",
        description: "Capture & organize learning",
        icon: GraduationCap,
        featureId: "knowledge",
      },
      {
        label: "Learning",
        route: "/learning",
        description: "Learning hub",
        icon: GraduationCap,
        featureId: "learning",
        children: [
          {
            label: "Skill Matrix",
            route: "/learning/skill-matrix",
            description: "Track your skills",
            icon: BarChart3,
            featureId: "skill_matrix",
          },
          {
            label: "Courses",
            route: "/learning/courses",
            description: "Your courses",
            icon: BookOpen,
            featureId: "courses",
          },
        ],
      },
      {
        label: "Creator Studio",
        route: "/creator-studio",
        description: "Write articles, blog posts, vlog scripts & books",
        icon: Zap,
        featureId: "creator_studio",
      },
      {
        label: "Library",
        route: "/library",
        description: "The reading room — everything you have written",
        icon: BookOpen,
        featureId: "library",
      },
    ],
  },

  {
    label: "Media & Memories",
    items: [
      {
        label: "Music",
        route: "/music",
        description: "Music memories & discovery",
        icon: Music2,
        featureId: "music",
      },
      {
        label: "Movies",
        route: "/movies",
        description: "Movie & TV memories",
        icon: Clapperboard,
        featureId: "movies",
      },
      {
        label: "Discovery Feed",
        route: "/discovery-feed",
        description: "Explore and discover",
        icon: Rss,
        featureId: "discovery_feed",
      },
    ],
  },

  {
    label: "Finance & Assets",
    items: [
      {
        label: "Finance",
        route: "/finance",
        description: "Financial overview and management",
        icon: Coins,
        featureId: "finance",
      },
      {
        label: "Inventory",
        route: "/inventory",
        description: "Track your belongings",
        icon: Package,
        featureId: "inventory",
        children: [
          {
            label: "Wardrobe",
            route: "/inventory/wardrobe",
            description: "Clothing inventory",
            icon: Shirt,
            featureId: "wardrobe",
          },
          {
            label: "Tech Gear",
            route: "/inventory/tech-gear",
            description: "Technology gear",
            icon: Laptop,
            featureId: "tech_gear",
          },
          {
            label: "Everyday Carry",
            route: "/inventory/everyday-carry",
            description: "Daily carry items",
            icon: Backpack,
            featureId: "everyday_carry",
          },
          {
            label: "Maintenance",
            route: "/inventory/maintenance",
            description: "Item maintenance",
            icon: Wrench,
            featureId: "maintenance",
          },
        ],
      },
      {
        label: "Purchases",
        route: "/purchases",
        description: "Purchase history",
        icon: ShoppingCart,
        featureId: "purchases",
      },
    ],
  },

  {
    label: "Health & Lifestyle",
    items: [
      {
        label: "Habits",
        route: "/habits",
        description: "Track your habits",
        icon: Repeat2,
        featureId: "habits",
      },
      {
        label: "Health",
        route: "/health",
        description: "Health tracking",
        icon: Heart,
        featureId: "health",
      },
      {
        label: "Mindset",
        route: "/mindset",
        description: "Mindfulness & reflection",
        icon: Activity,
        featureId: "mindset",
      },
      {
        label: "Wellness",
        route: "/wellness",
        description: "Mood, sleep, hydration & self-care",
        icon: Sun,
        featureId: "wellness",
        children: [
          {
            label: "Grooming",
            route: "/wellness/grooming",
            description: "Grooming & self-care routines",
            icon: Scissors,
            featureId: "grooming",
          },
          {
            label: "Sleep",
            route: "/wellness/sleep",
            description: "Sleep tracking, analytics & insights",
            icon: Moon,
            featureId: "sleep",
          },
        ],
      },
      {
        label: "Travel",
        route: "/travel",
        description: "Plan, track & remember your travels",
        icon: Plane,
        featureId: "travel",
        children: [
          {
            label: "Explore",
            route: "/travel/explore",
            description: "The Adventure Archive — map, expeditions, stories",
            icon: Compass,
            featureId: "travel-explore",
          },
        ],
      },
    ],
  },

  {
    label: "Life Management",
    items: [
      {
        label: "Goals",
        route: "/goals",
        description: "Your goals",
        icon: Target,
        featureId: "goals",
      },
      {
        label: "Strategy",
        route: "/strategy",
        description: "Life strategy",
        icon: Menu,
        featureId: "strategy",
        children: [
          {
            label: "Vision",
            route: "/strategy/vision",
            description: "Life vision",
            icon: Eye,
            featureId: "vision",
          },
          {
            label: "Decisions",
            route: "/strategy/decisions",
            description: "Decision log",
            icon: Scale,
            featureId: "decisions",
          },
          {
            label: "Principles",
            route: "/strategy/principles",
            description: "Life principles",
            icon: Compass,
            featureId: "principles",
          },
        ],
      },
      {
        label: "Career",
        route: "/career",
        description: "Professional career management",
        icon: Briefcase,
        featureId: "career",
      },
      {
        label: "Network",
        route: "/network",
        description: "Your network",
        icon: Users,
        featureId: "network",
      },
      {
        label: "Integrity",
        route: "/integrity",
        description: "Promise tracker & accountability",
        icon: Scale,
        featureId: "integrity",
      },
      {
        label: "Vault",
        route: "/vault",
        description: "Secure storage",
        icon: ShieldCheck,
        featureId: "vault",
      },
    ],
  },
];
