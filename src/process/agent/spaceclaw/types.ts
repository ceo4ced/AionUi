/**
 * @license
 * Copyright 2026 SpaceClaw (github.com/SpaceClaw/SpaceClaw)
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * SpaceClaw agent — connects AionUi to a SpaceClaw 1.0 brain published in
 * a SpacetimeDB instance. Unlike the other AionUi agent kinds (which shell
 * out to a local CLI binary), SpaceClaw lives entirely inside a SpacetimeDB
 * module: tables for state, reducers for mutations, procedures for HTTP
 * I/O including LLM calls. This adapter is the AionUi-side bridge that
 * speaks to the brain via the SpacetimeDB SDK.
 */

/** Default local SpacetimeDB endpoint */
export const DEFAULT_SPACETIME_URI = 'ws://127.0.0.1:3000';

/** Default brain module / database name */
export const DEFAULT_MODULE_NAME = 'spaceclaw-alwut';

/** Connection configuration */
export interface SpaceclawConnectionConfig {
  /** SpacetimeDB server URI (default: ws://127.0.0.1:3000) */
  spacetimeUri: string;
  /** Module / database name to bind to (default: spaceclaw-alwut) */
  moduleName: string;
  /** Optional auth token for non-anonymous identity */
  authToken?: string;
}

/** Status reported back to the registry / UI */
export type SpaceclawStatus =
  | 'unknown'
  | 'connecting'
  | 'connected'
  | 'error'
  | 'disconnected';
