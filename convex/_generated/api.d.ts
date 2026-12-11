/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as auth from "../auth.js";
import type * as documents from "../documents.js";
import type * as http from "../http.js";
import type * as ideas from "../ideas.js";
import type * as jwtKey from "../jwtKey.js";
import type * as lib_currentUser from "../lib/currentUser.js";
import type * as lib_ideasCore from "../lib/ideasCore.js";
import type * as lib_literatureCore from "../lib/literatureCore.js";
import type * as lib_openrouter from "../lib/openrouter.js";
import type * as lib_options from "../lib/options.js";
import type * as lib_tavily from "../lib/tavily.js";
import type * as literature from "../literature.js";
import type * as projects from "../projects.js";
import type * as publicResearch from "../publicResearch.js";
import type * as research from "../research.js";
import type * as tasks from "../tasks.js";
import type * as usage from "../usage.js";
import type * as users from "../users.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  auth: typeof auth;
  documents: typeof documents;
  http: typeof http;
  ideas: typeof ideas;
  jwtKey: typeof jwtKey;
  "lib/currentUser": typeof lib_currentUser;
  "lib/ideasCore": typeof lib_ideasCore;
  "lib/literatureCore": typeof lib_literatureCore;
  "lib/openrouter": typeof lib_openrouter;
  "lib/options": typeof lib_options;
  "lib/tavily": typeof lib_tavily;
  literature: typeof literature;
  projects: typeof projects;
  publicResearch: typeof publicResearch;
  research: typeof research;
  tasks: typeof tasks;
  usage: typeof usage;
  users: typeof users;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {
  betterAuth: import("@convex-dev/better-auth/_generated/component.js").ComponentApi<"betterAuth">;
};
