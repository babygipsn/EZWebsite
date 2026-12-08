import { ChatForm } from "./ChatForm";

type ChatMessage = {
  id: string;
  body: string;
  createdAt: Date;
  author: { id: string; name: string; role: string };
};

export function Chat({
  projectId,
  messages,
  currentUserId,
  subtitle = "Chat about changes — replies appear here.",
}: {
  projectId: string;
  messages: ChatMessage[];
  currentUserId: string;
  subtitle?: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <h2 className="font-semibold">Messages</h2>
      <p className="text-xs text-slate-500">{subtitle}</p>
      <div className="mt-4 space-y-3 max-h-96 overflow-y-auto">
        {messages.length === 0 && (
          <p className="text-sm text-slate-400">No messages yet. Say hi or describe what you&apos;d like changed.</p>
        )}
        {messages.map((m) => {
          const mine = m.author.id === currentUserId;
          const isTeam = m.author.role === "ADMIN";
          return (
            <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${
                  mine ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-800"
                }`}
              >
                <div className={`text-[11px] font-semibold ${mine ? "text-brand-100" : "text-slate-500"}`}>
                  {isTeam ? "EZWebsite team" : m.author.name}
                </div>
                <div className="whitespace-pre-wrap">{m.body}</div>
                <div className={`mt-0.5 text-[10px] ${mine ? "text-brand-100/80" : "text-slate-400"}`}>
                  {new Date(m.createdAt).toLocaleString()}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <ChatForm projectId={projectId} />
    </div>
  );
}
