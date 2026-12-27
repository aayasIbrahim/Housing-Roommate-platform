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

// Sidebar routes for the ADMIN dashboard (/admin).
// Based on the backend's admin-only endpoints:
// - GET /admin/dashboard/overview, /admin/audit-logs   (admin module)
// - GET /users/admin/all                               (user module)
// - GET /owner-applications, PATCH /:id/review         (ownerApplication module)
// - GET /properties/admin/all, PATCH /:id/review       (property module)
// - GET /bookings/admin/all                            (booking module)
// - GET /payments/admin/all                            (payment module)
// - GET /reviews/admin/all, PATCH /:id/moderate        (review module)
// - GET /reports/admin/all, PATCH /:id/assign|status   (report module)
// - GET /profiles/admin/all                            (userProfile module)
// - GET /conversations/admin/all                       (conversation module)
// - GET /notifications/admin/all                       (notification module)
// - GET /favorites/admin/all                           (favorite module)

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
