import {
  Info,
  CalendarDays,
  GraduationCap,
  Users,
  Trophy,
  History,
  Wrench,
  Award,
  Library,
  Video,
  FolderOpen,
  HeartHandshake,
  UserCheck,
  Network,
} from "lucide-react";
import type { NavItem } from "@/components/ui/navbar";

export const NAV_CONFIG: NavItem[] = [
  {
    id: "about",
    label: "About Us",
    icon: Info,
    isDropdown: true,
    dropdownContent: [
      {
        title: "Who We Are",
        items: [
          { label: "About ACCESS", href: "/about-us", icon: Info },
        ],
      },
      {
        title: "Accomplishments",
        items: [
          { label: "21st Archives", href: "/about-us/21st-archives", icon: Trophy },
        ],
      },
    ],
  },
  {
    id: "events",
    label: "Events",
    icon: CalendarDays,
    isDropdown: true,
    dropdownContent: [
      {
        title: "Browse Events",
        items: [
          { label: "Upcoming Events", href: "/events/upcoming", icon: CalendarDays },
          { label: "Past Events", href: "/events/past", icon: History },
        ],
      },
      {
        title: "By Type",
        items: [
          { label: "Workshops", href: "/events/workshops", icon: Wrench },
          { label: "Competitions", href: "/events/competitions", icon: Award },
        ],
      },
    ],
  },
  {
    id: "academics",
    label: "Academics",
    icon: GraduationCap,
    isDropdown: true,
    dropdownContent: [
      {
        title: "Learn",
        items: [
          { label: "Resources", href: "/academics/resources", icon: Library },
          { label: "Tutorials", href: "/academics/tutorials", icon: Video },
        ],
      },
      {
        title: "Get Involved",
        items: [
          { label: "Project Gallery", href: "/academics/projects", icon: FolderOpen },
          { label: "Mentorship", href: "/academics/mentorship", icon: HeartHandshake },
        ],
      },
    ],
  },
  {
    id: "members",
    label: "Members",
    icon: Users,
    isDropdown: true,
    dropdownContent: [
      {
        title: "Directory",
        items: [
          { label: "Members", href: "/members/directory", icon: UserCheck },
          { label: "Officers", href: "/members/officers", icon: Users },
        ],
      },
      {
        title: "Community",
        items: [
          { label: "Alumni Network", href: "/members/alumni", icon: Network },
        ],
      },
    ],
  },
];
