// Pi Coding Agent im eigenen Prozess: Ereignisse mitzählen.
// Aufruf: node src/messen.ts "<Prompt>" (Modell und Zugang nach Pi-Doku)
import {
  createAgentSession, SessionManager,
} from "@earendil-works/pi-coding-agent";

const m = {
  toolAufrufe: 0, toolFehler: 0, toolMs: 0, modellAufrufe: 0,
  tokensEin: 0, tokensAus: 0, compactions: 0, tokensVorCompaction: 0,
  wiederholungen: 0,
};

const { session } = await createAgentSession({
  sessionManager: SessionManager.inMemory(),
});

session.subscribe((e) => {
  if (e.type === "tool_execution_end") {
    m.toolAufrufe += 1;
    if (e.isError) m.toolFehler += 1;
    m.toolMs += e.durationMs ?? 0;
  } else if (e.type === "message_end" && e.message.role === "assistant") {
    const u = e.message.usage;
    m.modellAufrufe += 1;
    m.tokensEin += u.input + u.cacheRead + u.cacheWrite;
    m.tokensAus += u.output;
  } else if (e.type === "compaction_end" && e.result) {
    m.compactions += 1;
    m.tokensVorCompaction = Math.max(
      m.tokensVorCompaction, e.result.tokensBefore);
  } else if (e.type === "auto_retry_start") {
    m.wiederholungen += 1;
  }
});

const start = Date.now();
try {
  const prompt = process.argv[2] ?? "Fasse dieses Repository zusammen.";
  await session.prompt(prompt);
} finally {
  session.dispose();
}
console.log(JSON.stringify({ ...m, dauerMs: Date.now() - start }));
