import { Conversation } from "@/types";
import { getConversationUserInitials } from "./conversation.shared";

/** Small round avatar: profile image when set, green initials otherwise. */
export function ConversationAvatar({
  user,
  size = "size-11",
}: {
  user: Conversation["seeker"];
  size?: string;
}) {
  if (user.imageUrl) {
    return (
      <img
        src={user.imageUrl}
        alt=""
        className={`${size} shrink-0 rounded-full object-cover`}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`flex ${size} shrink-0 items-center justify-center rounded-full bg-[#176b5b] text-sm font-semibold text-white`}
    >
      {getConversationUserInitials(user)}
    </span>
  );
}
