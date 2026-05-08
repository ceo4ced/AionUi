/**
 * @license
 * Copyright 2026 SpaceClaw (github.com/SpaceClaw/SpaceClaw)
 * SPDX-License-Identifier: Apache-2.0
 */

import type { IResponseMessage } from '@/common/adapter/ipcBridge';
import type { TMessage } from '@/common/chat/chatLib';
import { uuid } from '@/common/utils';
import type {
  SpaceclawConnectionConfig,
  SpaceclawStatus,
} from '@process/agent/spaceclaw/types';
import {
  DEFAULT_MODULE_NAME,
  DEFAULT_SPACETIME_URI,
} from '@process/agent/spaceclaw/types';

/**
 * SpaceclawAdapter — bridges AionUi conversations to a SpaceClaw brain
 * (SpacetimeDB module) hosting the agent loop.
 *
 * Architecture:
 *
 *   ┌─────────┐   ipcBridge events   ┌──────────────────┐
 *   │ Renderer│ ◄──────────────────► │ SpaceclawAdapter │
 *   └─────────┘                      └──────┬───────────┘
 *                                           │ SpacetimeDB SDK (WebSocket)
 *                                           ▼
 *                                    ┌──────────────────┐
 *                                    │  Local / Remote  │
 *                                    │   SpacetimeDB    │
 *                                    │   ┌──────────┐   │
 *                                    │   │  Brain   │   │
 *                                    │   │  module  │   │
 *                                    │   └──────────┘   │
 *                                    └──────────────────┘
 *
 * Message flow on user input:
 *
 *   1. Adapter calls reducers.send_message(text) — inserts user row
 *      with role='user' into the brain's `message` table.
 *   2. Adapter calls procedures.chat_with_agent() — brain reads recent
 *      messages, calls the configured LLM, inserts assistant row with
 *      role='assistant'.
 *   3. Adapter's subscription on the `message` table emits the new
 *      assistant row up to AionUi as an IResponseMessage stream event.
 *
 * Status: SKELETON. The SpacetimeDB SDK wiring is left as TODOs below;
 * this file establishes the contract and message shape AionUi will see.
 */

export interface SpaceclawAdapterConfig {
  conversationId: string;
  connection: SpaceclawConnectionConfig;
  onStreamEvent: (data: IResponseMessage) => void;
  onStatusChange?: (status: SpaceclawStatus) => void;
}

export class SpaceclawAdapter {
  private readonly conversationId: string;
  private readonly connection: SpaceclawConnectionConfig;
  private readonly onStreamEvent: (data: IResponseMessage) => void;
  private readonly onStatusChange?: (status: SpaceclawStatus) => void;
  private status: SpaceclawStatus = 'unknown';
  private currentStreamMsgId: string | null = null;

  constructor(config: SpaceclawAdapterConfig) {
    this.conversationId = config.conversationId;
    this.connection = {
      spacetimeUri: config.connection.spacetimeUri || DEFAULT_SPACETIME_URI,
      moduleName: config.connection.moduleName || DEFAULT_MODULE_NAME,
      authToken: config.connection.authToken,
    };
    this.onStreamEvent = config.onStreamEvent;
    this.onStatusChange = config.onStatusChange;
  }

  /** Open the WebSocket connection to SpacetimeDB and subscribe to tables. */
  async start(): Promise<void> {
    this.setStatus('connecting');
    // TODO: Wire up real SpacetimeDB SDK connection.
    //
    //   const conn = await DbConnection.builder()
    //     .withUri(this.connection.spacetimeUri)
    //     .withModuleName(this.connection.moduleName)
    //     .withToken(this.connection.authToken)
    //     .onConnect(() => this.setStatus('connected'))
    //     .onDisconnect(() => this.setStatus('disconnected'))
    //     .onConnectError(() => this.setStatus('error'))
    //     .build();
    //
    //   conn.subscriptionBuilder()
    //     .subscribe(['SELECT * FROM message'])
    //     .onApplied(() => { /* initial sync */ })
    //     .build();
    //
    //   conn.db.message.onInsert((ctx, row) => {
    //     if (row.role !== 'assistant') return;
    //     this.emitAssistantRow(row);
    //   });
    //
    //   this.conn = conn;
    throw new Error(
      'SpaceclawAdapter: SpacetimeDB SDK wiring not yet implemented'
    );
  }

  /** Send a user message and trigger the agent loop. */
  async sendMessage(_message: TMessage, _text: string): Promise<void> {
    // TODO:
    //   1. await this.conn.reducers.sendMessage({ text });
    //   2. await this.conn.procedures.chatWithAgent({});
    //   3. The subscription's onInsert above will surface the assistant
    //      reply asynchronously — no synchronous return value needed.
    throw new Error(
      'SpaceclawAdapter.sendMessage not yet implemented'
    );
  }

  /** Cleanly close the SpacetimeDB connection. */
  async stop(): Promise<void> {
    // TODO: this.conn?.disconnect();
    this.setStatus('disconnected');
  }

  /** Dispose of resources (called by AionUi on conversation close). */
  async dispose(): Promise<void> {
    return this.stop();
  }

  // ── Internal ────────────────────────────────────────────────────────────

  private setStatus(status: SpaceclawStatus) {
    this.status = status;
    this.onStatusChange?.(status);
  }

  // Adapter for AionUi's IResponseMessage stream — assistant rows from
  // the brain become assistant chat events in AionUi's UI.
  // private emitAssistantRow(row: { text: string }) {
  //   const msgId = this.currentStreamMsgId ?? uuid();
  //   this.currentStreamMsgId = msgId;
  //   this.onStreamEvent({
  //     conversation_id: this.conversationId,
  //     msg_id: msgId,
  //     type: 'content',
  //     data: { content: row.text },
  //   } as IResponseMessage);
  // }

  /** Quiet linter — keep `uuid` and `currentStreamMsgId` reachable until SDK wiring lands. */
  protected _stubUsage() {
    void uuid;
    void this.currentStreamMsgId;
  }
}
