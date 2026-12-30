import {
  Info,
  Grid3X3,
  Megaphone,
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
  LayoutDashboard,
  Link2,
  BarChart3,
  Database,
  ArrowLeft,
} from "lucide-react";
import type { NavItem } from "@/components/ui/navbar";

export const getSiteNav = (language: "en" | "fil"): NavItem[] => [
  {
    id: "about",
    label: language === "fil" ? "Tungkol" : "About Us",
    icon: Info,
    isDropdown: true,
    dropdownContent: [
      {
        title: language === "fil" ? "Sino Kami" : "Who We Are",
        items: [
          { label: language === "fil" ? "Tungkol sa ACCESS" : "About ACCESS", href: "/about-us", icon: Info },
          { label: "Blog", href: "/blog", icon: Library },
          { label: "Pixel Plaza", href: "/place", icon: Grid3X3 },
        ],
      },
      {
        title: language === "fil" ? "Mga Nakamit" : "Accomplishments",
        items: [
          { label: language === "fil" ? "Arkibo ng Ika-21" : "21st Archives", href: "/about-us/21st-archives", icon: Trophy },
        ],
      },
    ],
  },
  {
    id: "events",
    label: language === "fil" ? "Ganap" : "Events",
    icon: CalendarDays,
    isDropdown: true,
    dropdownContent: [
      {
        title: language === "fil" ? "Mga Kaganapan" : "Browse Events",
        items: [
          { label: language === "fil" ? "Mga Anunsyo" : "Announcements", href: "/announcements", icon: Megaphone },
          { label: language === "fil" ? "Mga Nalalapit na Ganap" : "Upcoming Events", href: "/events/upcoming", icon: CalendarDays },
          { label: language === "fil" ? "Mga Nakaraang Ganap" : "Past Events", href: "/events/past", icon: History },
        ],
      },
      {
        title: language === "fil" ? "Ayon sa Uri" : "By Type",
        items: [
          { label: language === "fil" ? "Mga Pagsasanay" : "Workshops", href: "/events/workshops", icon: Wrench },
          { label: language === "fil" ? "Mga Paligsahan" : "Competitions", href: "/events/competitions", icon: Award },
        ],
      },
    ],
  },
  {
    id: "academics",
    label: language === "fil" ? "Pag-aaral" : "Academics",
    icon: GraduationCap,
    isDropdown: true,
    dropdownContent: [
      {
        title: language === "fil" ? "Matuto" : "Learn",
        items: [
          { label: language === "fil" ? "Mga Kagamitan" : "Resources", href: "/academics/resources", icon: Library },
          { label: language === "fil" ? "Ace at mga pagsusulit" : "Ace & mock exams", href: "/academics/ace", icon: GraduationCap },
          { label: language === "fil" ? "Mga Gabay" : "Tutorials", href: "/academics/tutorials", icon: Video },
        ],
      },
      {
        title: language === "fil" ? "Makilahok" : "Get Involved",
        items: [
          { label: language === "fil" ? "Mga Proyekto" : "Project Gallery", href: "/academics/projects", icon: FolderOpen },
          { label: language === "fil" ? "Paggabay" : "Mentorship", href: "/academics/mentorship", icon: HeartHandshake },
        ],
      },
    ],
  },
  {
    id: "members",
    label: language === "fil" ? "Kasapi" : "Members",
    icon: Users,
    isDropdown: true,
    dropdownContent: [
      {
        title: language === "fil" ? "Talaan" : "Directory",
        items: [
          { label: language === "fil" ? "Aking dashboard" : "My dashboard", href: "/members", icon: LayoutDashboard },
          { label: language === "fil" ? "Mga Kasapi" : "Members", href: "/members/directory", icon: UserCheck },
          { label: language === "fil" ? "Mga Opisyal" : "Officers", href: "/members/officers", icon: Users },
        ],
      },
      {
        title: language === "fil" ? "Komunidad" : "Community",
        items: [
          { label: language === "fil" ? "Usapan" : "Chat & forums", href: "/members/community", icon: Users },
          { label: language === "fil" ? "Sarbey at botohan" : "Surveys & voting", href: "/members/polls", icon: UserCheck },
          { label: language === "fil" ? "Mga ambag sa GitHub" : "GitHub contributions", href: "/members/contributions", icon: Network },
          { label: language === "fil" ? "Ugnayan ng mga Alumni" : "Alumni Network", href: "/members/alumni", icon: Network },
        ],
      },
    ],
  },
];

export const getCmsNav = (language: "en" | "fil"): NavItem[] => [
  {
    id: "cms-hub",
    label: language === "fil" ? "Buod" : "Dashboard",
    href: "/cms",
    icon: LayoutDashboard,
    isDropdown: false,
  },
  {
    id: "content",
    label: language === "fil" ? "Nilalaman" : "Content",
    icon: CalendarDays,
    isDropdown: true,
    dropdownContent: [
      {
        title: language === "fil" ? "Pamahalaan" : "Manage",
        items: [
          { label: language === "fil" ? "Mga Anunsyo" : "Announcements", href: "/officers/announcements", icon: Megaphone },
          { label: language === "fil" ? "Ganap at Pagpaparehistro" : "Events & Registration", href: "/officers/events", icon: CalendarDays },
          { label: language === "fil" ? "Blog at proyekto" : "Blog & projects", href: "/officers/posts", icon: Library },
          { label: language === "fil" ? "Mga hamon" : "Challenges", href: "/officers/challenges", icon: Trophy },
          { label: language === "fil" ? "Paikliin ang Link" : "Link Shortener", href: "/officers/link-shortener", icon: Link2 },
          { label: language === "fil" ? "Mga Gabay at Kagamitan" : "Reviewers & Resources", href: "/officers/resources", icon: Library },
        ],
      },
    ],
  },
  {
    id: "directory",
    label: language === "fil" ? "Talaan" : "Directory",
    icon: Users,
    isDropdown: true,
    dropdownContent: [
      {
        title: language === "fil" ? "Mga Tao at Datos" : "People & Data",
        items: [
          { label: language === "fil" ? "Mga Kasapi at Opisyal" : "Members & Officers", href: "/officers/members", icon: UserCheck },
          { label: language === "fil" ? "Sarbey at botohan" : "Surveys & voting", href: "/officers/polls", icon: UserCheck },
          { label: language === "fil" ? "Pagsusuri" : "Analytics", href: "/officers/analytics", icon: BarChart3 },
          { label: language === "fil" ? "Imbakan ng Datos" : "Database", href: "/officers/database", icon: Database },
        ],
      },
    ],
  },
  {
    id: "cms-exit",
    label: language === "fil" ? "Pangunahing Site" : "Main Site",
    href: "/",
    icon: ArrowLeft,
    isDropdown: false,
  },
];
