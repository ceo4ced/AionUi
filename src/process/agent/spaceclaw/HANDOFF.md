# SpaceClaw Agent — Handoff Notes

This directory adds **SpaceClaw 1.0** as a first-class agent kind in
AionUi. It's a fork-feature against `iOfficeAI/AionUi` upstream.

## What SpaceClaw is

A SpacetimeDB-native agent runtime: tables for state, reducers for
mutations, procedures for HTTP I/O including LLM calls. Unlike every
other AionUi agent (which shells out to a CLI binary), SpaceClaw lives
inside a SpacetimeDB module — `process_message` is a database
procedure, not a CLI command. The brain module currently lives at
<https://github.com/SpaceClaw/SpaceClaw/tree/main/spaceclaw-alwut/spacetimedb>.

## What's done in this commit

- New `kind: 'spaceclaw'` in `DetectedAgentKind`
  (`src/common/types/detectedAgent.ts`)
- New `SpaceclawDetectedAgent` type alias + KindFields entry
  (`spacetimeUri`, `moduleName`, `brainVersion`)
- Agent registered in `AgentRegistry.merge()` as an always-present
  engine alongside Gemini and Aionrs (`createSpaceclawAgent()`)
- Skeleton adapter at `src/process/agent/spaceclaw/`:
  - `types.ts` — connection config, status enum, defaults
  - `SpaceclawAdapter.ts` — class skeleton with the message-flow
    contract documented inline; SDK wiring marked TODO
  - `index.ts` — public re-exports
  - this `HANDOFF.md`

## What's left (roughly in implementation order)

1. **Add the `spacetimedb` SDK dependency** to AionUi's `package.json`
   (`spacetimedb: ^2.2.0`). Currently the adapter references the SDK
   only in TODO comments.

2. **Wire the connection** in `SpaceclawAdapter.start()`:
   `DbConnection.builder().withUri(...).withModuleName(...).build()`.
   Subscribe to `SELECT * FROM message`. On `message.onInsert` rows
   with `role === 'assistant'`, emit an `IResponseMessage` to AionUi's
   stream channel.

3. **Wire `sendMessage`**: call `conn.reducers.sendMessage({ text })`
   then `conn.procedures.chatWithAgent({})`. The assistant reply
   arrives asynchronously through the subscription set up in step 2 —
   no synchronous return needed.

4. **Connection target resolution**: today `DEFAULT_SPACETIME_URI` and
   `DEFAULT_MODULE_NAME` are hardcoded. Add a settings page (or extend
   the existing remote-agents config UI) so users can point the
   adapter at their own SpacetimeDB host + module.

5. **Update the kind switches** that the TypeScript compiler will
   complain about — `src/process/services/ConversationServiceImpl.ts`,
   `src/common/utils/buildAgentConversationParams.ts`,
   `src/process/team/TeamSessionService.ts`,
   `src/process/services/cron/WorkerTaskManagerJobExecutor.ts`,
   plus the renderer-side switches in `chat/sendbox.tsx`,
   `useSendBoxDraft.ts`, `team/TeamChatView.tsx`,
   `conversation/components/ChatConversation.tsx`. Each needs a
   `case 'spaceclaw':` branch — minimum viable is to route through the
   adapter created above.

6. **Conversation model**: the brain's `message` table is shared
   across conversations (currently no conversation_id column). Either
   add a conversation_id column to the brain schema and filter on it,
   or treat each AionUi conversation as a separate published module.
   Recommended: add the column upstream in SpaceClaw and refilter
   here.

7. **Auth bridging**: AionUi authenticates separately from
   SpacetimeDB. For now we pass `authToken: undefined` (anonymous
   SpacetimeDB identity). Later, integrate with AionUi's auth so the
   AionUi user's identity propagates to SpacetimeDB.

8. **Built-in launch helper**: optionally bundle a "Start local
   SpacetimeDB" button that runs `spacetime start` if not already
   running, similar to how AionUi auto-launches local CLI agents.

## Known type-error spots after this commit

The `'spaceclaw'` kind is added to the union but several `switch
(agent.kind)` sites won't compile until step 5 is done. They'll either
fall through (if exhaustive `never` checks are absent) or need
explicit `case 'spaceclaw':` arms.

Run `bun run lint` (or whatever the type-check command is in this
fork) to see the list. Each is a small, mechanical addition.

## Why this fork instead of a from-scratch UI

AionUi has 9 months of UI iteration in front of 24K stars. Building
SpaceClaw as agent #21 in their already-polished surface is faster
than rebuilding the same UI patterns ourselves. The trade is
positioning: SpaceClaw becomes "the SpacetimeDB-backed agent inside
AionUi" rather than its own product. The architectural pitch
(database-as-runtime) survives intact — only the front door changes.

## Upstream sync

Upstream is `iOfficeAI/AionUi`. To pull future updates:

```sh
git fetch upstream
git merge upstream/main
```

Conflicts will most likely be in `AgentRegistry.ts` and the kind
switches as they evolve theirs.
