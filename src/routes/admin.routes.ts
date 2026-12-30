import {
  Bell,
  Building2,
  CalendarCheck,
  CreditCard,
  FileCheck2,
  Flag,
  Heart,
  LayoutDashboard,
  MessagesSquare,
  ScrollText,
  Star,
  UserRound,
  Users,
  UsersRound,
} from "lucide-react";

            

const prefix = "/admin";

export const adminRoutes = [
  {
    title: "Management",
    items: [
      { title: "Overview", url: prefix, icon: LayoutDashboard },
      { title: "Users", url: `${prefix}/users`, icon: UsersRound },
      {
        title: "Owner Applications",
        url: `${prefix}/owner-applications`,
        icon: FileCheck2,
      },
      { title: "Properties", url: `${prefix}/properties`, icon: Building2 },
      { title: "Bookings", url: `${prefix}/bookings`, icon: CalendarCheck },
      { title: "Payments", url: `${prefix}/payments`, icon: CreditCard },
    ],
  },
  {
    title: "Moderation",
    items: [
      { title: "Reviews", url: `${prefix}/reviews`, icon: Star },
      { title: "Reports", url: `${prefix}/reports`, icon: Flag },
      { title: "Profiles", url: `${prefix}/profiles`, icon: Users },
      {
        title: "Conversations",
        url: `${prefix}/conversations`,
        icon: MessagesSquare,
      },
      {
        title: "Notifications",
        url: `${prefix}/notifications`,
        icon: Bell,
      },
      { title: "Favorites", url: `${prefix}/favorites`, icon: Heart },
      { title: "Audit Logs", url: `${prefix}/audit-logs`, icon: ScrollText },
    ],
  },
  {
    title: "Account",
    items: [{ title: "Profile", url: `${prefix}/profile`, icon: UserRound }],
  },
];
