import {
  Bell,
  CalendarCheck,
  CreditCard,
  FileCheck2,
  Flag,
  Heart,
  LayoutDashboard,
  MessageSquare,
  Search,
  Star,
  UserRound,
} from "lucide-react";



const prefix = "/seeker";

export const seekerRoutes = [
  {
    title: "Dashboard",
    items: [
      { title: "Overview", url: prefix, icon: LayoutDashboard },
      {
        title: "Browse Properties",
        url: `${prefix}/properties`,
        icon: Search,
      },
    ],
  },
  {
    title: "Stay",
    items: [
      { title: "My Bookings", url: `${prefix}/bookings`, icon: CalendarCheck },
      { title: "Favorites", url: `${prefix}/favorites`, icon: Heart },
      { title: "Payments", url: `${prefix}/payments`, icon: CreditCard },
      { title: "My Reviews", url: `${prefix}/reviews`, icon: Star },
    ],
  },
  {
    title: "Communication",
    items: [
      { title: "Messages", url: `${prefix}/messages`, icon: MessageSquare },
      {
        title: "Notifications",
        url: `${prefix}/notifications`,
        icon: Bell,
      },
    ],
  },
  {
    title: "Account",
    items: [
      {
        title: "Owner Application",
        url: `${prefix}/owner-application`,
        icon: FileCheck2,
      },
      { title: "My Reports", url: `${prefix}/reports`, icon: Flag },
      { title: "Profile", url: `${prefix}/profile`, icon: UserRound },
    ],
  },
];
