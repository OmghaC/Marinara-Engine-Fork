import type { ComponentType, SVGProps } from "react";
import { Gamepad2, MessageSquare, Theater } from "lucide-react";
import type { ChatMode } from "@marinara-engine/shared";

type ChatModeSvgProps = Omit<SVGProps<SVGSVGElement>, "ref"> & {
  size?: string | number;
  absoluteStrokeWidth?: boolean;
  "data-chat-mode-icon"?: ChatMode;
};

export const CHAT_MODE_ICON_COMPONENTS = {
  conversation: MessageSquare,
  roleplay: Theater,
  game: Gamepad2,
};

type ChatModeIconProps = ChatModeSvgProps & {
  mode: ChatMode;
};

export function ChatModeIcon({ mode, ...props }: ChatModeIconProps) {
  const Icon = CHAT_MODE_ICON_COMPONENTS[mode] as unknown as ComponentType<ChatModeSvgProps>;

  return <Icon data-chat-mode-icon={mode} {...props} />;
}
