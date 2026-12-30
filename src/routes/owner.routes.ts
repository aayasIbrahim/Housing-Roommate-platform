import {
  Bell,
  Building2,
  CalendarCheck,
  CreditCard,
  Flag,
  Heart,
  LayoutDashboard,
  MessageSquare,
  Plus,
  Star,
  UserRound,
} from "lucide-react";

const prefix = "/owner";

export const ownerRoutes = [
  {
    title: "Dashboard",
    items: [
      { title: "Overview", url: prefix, icon: LayoutDashboard },
      { title: "My Properties", url: `${prefix}/properties`, icon: Building2 },
      {
        title: "Add Property",
        url: `${prefix}/properties/new`,
        icon: Plus,
      },
    ],
  },
  {
    title: "Bookings & Finance",
    items: [
      {
        title: "Booking Requests",
        url: `${prefix}/bookings`,
        icon: CalendarCheck,
      },
      {
        title: "Received Payments",
        url: `${prefix}/payments`,
        icon: CreditCard,
      },
      { title: "Reviews", url: `${prefix}/reviews`, icon: Star },
    ],
  },
  {
    title: "Communication",
    items: [
      { title: "Favorites", url: `${prefix}/favorites`, icon: Heart },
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
      { title: "My Reports", url: `${prefix}/reports`, icon: Flag },
      { title: "Profile", url: `${prefix}/profile`, icon: UserRound },
    ],
  },
];
