import { useState } from "react";
import type { CustomTrackerField } from "@marinara-engine/shared";

type OmghaTab =
  | "player"
  | "stats"
  | "skills"
  | "inventory"
  | "relations";

interface OmghaRpgInterfaceProps {
  customTrackerFields: CustomTrackerField[];
  playerName: string;
}

function getTrackerNumber(
  fields: CustomTrackerField[],
  name: string,
  fallback = 0,
): number {
  const field = fields.find(
    (field) => field.name.toLowerCase() === name.toLowerCase(),
  );

  if (!field) return fallback;

  const parsed = Number(field.value);

  if (!Number.isFinite(parsed)) {
    return fallback;
  }

  return Math.max(0, Math.min(100, parsed));
}

function StatBar({
  label,
  value,
  barClassName,
}: {
  label: string;
  value: number;
  barClassName: string;
}) {
  return (
    <div className="space-y-1">
      <div className="text-xs font-medium opacity-80">
        {label}
      </div>

      <div className="relative h-6 overflow-hidden rounded-md bg-black/30">
        <div
          className={`absolute inset-y-0 left-0 transition-[width] duration-300 ${barClassName}`}
          style={{
            width: `${value}%`,
          }}
        />

        <div className="absolute inset-0 flex items-center justify-center text-xs font-semibold text-white">
          {value} / 100
        </div>
      </div>
    </div>
  );
}

export function OmghaRpgInterface({
  customTrackerFields,
  playerName,
}: OmghaRpgInterfaceProps) {
  const [activeTab, setActiveTab] = useState<OmghaTab>("player");

  const hp = getTrackerNumber(customTrackerFields, "HP");
  const fatigue = getTrackerNumber(customTrackerFields, "Fatigue");
  const energy = getTrackerNumber(customTrackerFields, "Energy");

  const tabs: Array<{
    id: OmghaTab;
    label: string;
  }> = [
    { id: "player", label: "Player" },
    { id: "stats", label: "Stats" },
    { id: "skills", label: "Skills" },
    { id: "inventory", label: "Inventory" },
    { id: "relations", label: "Relations" },
  ];

  return (
    <div className="my-3 overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--card)]">
      {/* Header */}
      <div className="border-b border-[var(--border)] px-4 py-3">
        <div className="text-sm font-semibold">
          {playerName}
        </div>

        <div className="text-[0.65rem] uppercase tracking-wider opacity-50">
          Character Interface
        </div>
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto border-b border-[var(--border)]">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={[
                "relative shrink-0 px-4 py-2 text-xs transition-colors",
                active
                  ? "bg-[var(--secondary)] font-semibold"
                  : "opacity-60 hover:bg-[var(--secondary)] hover:opacity-100",
              ].join(" ")}
            >
              {tab.label}

              {active && (
                <span className="absolute inset-x-2 bottom-0 h-0.5 bg-[var(--foreground)]" />
              )}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="min-h-36 p-4">
        {activeTab === "player" && (
          <div className="space-y-4">
            <StatBar
              label="HP"
              value={hp}
              barClassName="bg-red-600"
            />

            <StatBar
              label="Fatigue"
              value={fatigue}
              barClassName="bg-yellow-500"
            />

            <StatBar
              label="Energy"
              value={energy}
              barClassName="bg-blue-600"
            />
          </div>
        )}

        {activeTab === "stats" && (
          <EmptyTab label="Stats" />
        )}

        {activeTab === "skills" && (
          <EmptyTab label="Skills" />
        )}

        {activeTab === "inventory" && (
          <InventoryPlaceholder />
        )}

        {activeTab === "relations" && (
          <EmptyTab label="Relations" />
        )}
      </div>
    </div>
  );
}

function EmptyTab({
  label,
}: {
  label: string;
}) {
  return (
    <div className="flex min-h-28 items-center justify-center text-xs opacity-40">
      {label} — not implemented
    </div>
  );
}

function InventoryPlaceholder() {
  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
      <InventorySlot emoji="🗡️" name="Sword" />
      <InventorySlot emoji="🧪" name="Potion" />
      <InventorySlot emoji="🔑" name="Old Key" />
      <InventorySlot emoji="📜" name="Scroll" />
    </div>
  );
}

function InventorySlot({
  emoji,
  name,
}: {
  emoji: string;
  name: string;
}) {
  return (
    <button
      type="button"
      className="flex aspect-square min-w-0 flex-col items-center justify-between rounded-md border border-[var(--border)] bg-black/10 p-2 transition-colors hover:bg-[var(--secondary)]"
    >
      <div className="flex flex-1 items-center justify-center text-2xl">
        {emoji}
      </div>

      <div className="w-full truncate text-center text-[0.65rem] opacity-80">
        {name}
      </div>
    </button>
  );
}