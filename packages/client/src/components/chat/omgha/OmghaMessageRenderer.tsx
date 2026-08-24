import type { ReactNode } from "react";
import type { CustomTrackerField } from "@marinara-engine/shared";
import { OmghaRpgInterface } from "./OmghaRpgInterface";

interface OmghaMessageRendererProps {
  content: string;
  renderText: (content: string) => ReactNode;
  customTrackerFields: CustomTrackerField[];
  playerName: string;
}

export function OmghaMessageRenderer({
  content,
  renderText,
  customTrackerFields,
  playerName,
}: OmghaMessageRendererProps) {
  const blockRegex = /<omgha_ui\s*\/>|<omgha_ui>\s*<\/omgha_ui>/gi;

  const parts: ReactNode[] = [];

  let lastIndex = 0;
  let partIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = blockRegex.exec(content)) !== null) {
    const before = content.slice(lastIndex, match.index);

    if (before) {
      parts.push(
        <div key={`text-${partIndex++}`} className="contents">
          {renderText(before)}
        </div>,
      );
    }

    parts.push(
      <OmghaRpgInterface
        key={`omgha-${partIndex++}`}
        customTrackerFields={customTrackerFields}
        playerName={playerName}
      />,
    );

    lastIndex = blockRegex.lastIndex;
  }

  const after = content.slice(lastIndex);

  if (after) {
    parts.push(
      <div key={`text-${partIndex++}`} className="contents">
        {renderText(after)}
      </div>,
    );
  }

  // Brak markerów Omgha.
  if (parts.length === 0) {
    return <>{renderText(content)}</>;
  }

  return <>{parts}</>;
}