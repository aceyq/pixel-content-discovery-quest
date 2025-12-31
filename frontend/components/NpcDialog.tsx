"use client";

type Props = {
  title: string | null;
  message: string;
};

export default function NpcDialog({ title, message }: Props) {
  return (
    <div className="rounded-2xl border bg-white p-5 shadow-sm">
      <div className="flex gap-3 items-start">
        <div className="h-12 w-12 rounded-xl border bg-gray-50 flex items-center justify-center text-xs">
          NPC
        </div>
        <div className="flex-1">
          <div className="text-sm font-semibold">
            {title ? `Guide says (about “${title}”)` : "Guide says"}
          </div>
          <div className="mt-2 text-sm leading-relaxed opacity-80">{message}</div>
        </div>
      </div>
    </div>
  );
}
