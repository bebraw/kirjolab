# Feature: Grounded Model Operations

## Blueprint

### Context

Kirjolab uses local-capable language models to propose inspectable scholarly
changes. Typed capabilities cover passage revision, evidence-backed claim
drafting, and researcher-guided claim stress testing, with clarity drilling,
ideation, reference discovery, and structured syntax exposed through the same
operation framework as their contracts land. All mutation operations preserve
a human review boundary.

The manuscript guide also supports transient, non-mutating paragraph-purpose
analysis after session opt-in. Its output describes current prose and offers
advisory hints; it has no candidate creation or apply action.

### Architecture

- One typed registry defines every assistant operation's presentation, target
  scopes, evidence requirement, action, and availability. The UI does not infer
  operation semantics from a generic prompt.
- One browser-local XState actor coordinates generation, clarification input,
  transient review, candidate persistence, and apply/reject decisions. Provider
  clients, manuscript/Yjs data, persisted candidates, and DOM rendering remain
  outside the actor. The assistant-generation presenter owns this actor. A
  change to the captured active manuscript file makes an awaiting or reviewable
  transient result stale before it can continue.
- The assistant result panel retains the captured context for the transient
  table, clarity question, idea, phrasing, or rewrite it presents and emits that
  same context with a guarded continuation, insertion, or revision-choice
  intent. The application coordinator must not maintain a parallel current-
  result discriminator or reconstruct the context from later editor state.
- A bounded assistant-generation presenter routes all registered operations
  across the task, result, and candidate-list owners from one canonical
  generation input. It returns only a created candidate, the next transient
  workflow state, and result-specific status. It owns the assistant XState
  actor, busy and decision availability, source-staleness transitions, task and
  settings subscriptions, evidence selection and focus guidance, generation
  routing, clarity continuation, captured-table validation and portable
  spacing, promoted-revision persistence sequencing, and candidate-review event
  handling. Captured-table validation derives manuscript text, source revision,
  and collaboration stability from the same canonical authoring binding used by
  generation, without a duplicate table-state callback. Candidate persistence remains in its bounded list owner; provider
  instances derive from validated model-settings state. The application retains
  canonical workspace and Library refresh, context and PDF navigation, toast
  policy, authorized Yjs mutation, editor selection, and remembered authoring
  selection through narrow typed callbacks.
- A non-empty manuscript selection always resolves exactly. Otherwise the
  remembered Yjs-relative caret expands deterministically to the configured
  sentence, paragraph, or Markdown section, or remains an insertion point.
  The resolved target is previewed before provider I/O.

- `revise-selection` captures one current exact passage, instruction, provider
  adapter/label, model name, and one to twelve typed, versioned evidence
  references before provider I/O.
- A provider-neutral browser contract isolates operation semantics from the
  initial OpenAI-compatible HTTP adapter.
- `analyzeParagraph` is a separate observational capability used by
  [Outline & hints](../manuscript-map/spec.md), under
  [ADR-246](../../docs/adrs/implemented/ADR-246-place-live-outline-and-hints-in-context.yaml).
  It reuses the configured provider and connection settings, including existing
  companion paths. It accepts the active paragraph (at most 8,000 characters),
  section title (500), and previous and next paragraphs (2,000 each); it never
  sends a whole document or unrelated research resources.
- Paragraph analysis returns only a tentative purpose of at most 400 characters
  or `null`, and zero to three distinct hints of at most 600 characters each.
  The adapter validates this response and retains provider/model identity.
  Empty hints and an unclear purpose are valid; replacement prose is not an
  accepted analysis field.
- A disposable guide-owned scheduler waits 1.5 seconds after active paragraph
  or supplied context changes. Requests require session opt-in, a visible
  guide, a supported prose target, and an available provider, and pause during
  input-method composition. Editing and the local outline remain available.
  Captured target, context, and provider changes abort or supersede old work;
  late completions cannot overwrite current feedback. Results distinguish
  pending, current, stale, unclear, failed, and unavailable states. Enablement,
  results, and retries write neither candidates nor canonical project state.
- `summarizeOutline` is a separate observational capability under
  [ADR-254](../../docs/adrs/implemented/ADR-254-summarize-the-manuscript-outline-on-demand.yaml).
  Each request sends a heading title (up to 500 characters) and at most 12
  ordered inputs. Prose inputs are at most 8,000 characters each and 12,000
  combined. Synthesis inputs are validated summaries of at most 240
  characters each. Every prose input has a request-local number and the
  response must return exactly one result per number. Each result is a
  line of up to 240 characters or null. Synthesis returns a section line
  only. Unsupported or unclear prose falls back to an excerpt. A section
  synopsis requires coverage of its prose and subsections. No persistent
  output, manuscript change, or revision candidate is produced.
- `clarity-drill` first returns one bounded ambiguity and one focused question.
  Only after the researcher answers does a second typed request return two to
  four bounded passage rewrites with short rationales. The drill is transient;
  choosing an option creates an ordinary targeted revision candidate with the
  captured source revision and evidence rather than changing prose directly.
  Clarity candidates may have no research evidence because the researcher's
  answer and captured prose are their provenance; ordinary grounded revision
  continues to require selected evidence in the UI.
- `stress-test-claim` applies a Toulmin-inspired lens to one exact visible
  manuscript target and one to twelve selected evidence resources. Its first
  request returns one bounded assessment and question for each of reasoning,
  scope and strength, and exceptions. The model identifies what to examine but
  does not answer the questions, invent a warrant or counterevidence, or score
  argument quality. After the researcher answers all three, a second request
  returns two to four complete bounded replacements. Choosing one creates an
  ordinary evidence-bearing targeted revision candidate; all questions,
  answers, and unchosen alternatives remain transient.
- `ideate` returns three to five distinct direction cards for the visible
  selection, paragraph, or Markdown section. Each card contains a bounded title,
  rationale, and complete target replacement draft. Ideas remain transient;
  promoting one creates an evidence-optional targeted candidate captured against
  the original source revision.
- `phrase-passage` accepts one independently authored rhetorical purpose and up
  to five matching patterns from the reviewed licensed-paper inventory. It
  returns three to five complete contextual alternatives with rationales. The
  alternatives are transient; choosing one creates an ordinary targeted
  revision candidate against the captured exact passage and source revision.
- `build-table` accepts separate caption, column, and pipe-delimited row fields
  instead of forcing complex requirements into one prompt. The model returns
  bounded structured cells with the requested dimensions; the client validates
  the shape and serializes portable GFM deterministically. The researcher sees
  the exact syntax and explicitly inserts or replaces it only while the captured
  manuscript revision and target still match.
- The bounded assistant task owner normalizes claim relations, resolves the
  selected reviewed phrasing purpose, parses structured-table fields, and
  exposes non-throwing table readiness. It combines canonical stability,
  evidence-count, target, provider, and workflow inputs with operation policy
  to own generation readiness. Generation orchestration consumes those typed
  projections and availability inputs rather than re-reading raw form strings
  or duplicating task policy.
- `find-references` lets the model formulate one bounded search query and a
  rationale from the visible claim, but never accepts model-authored citation
  records. The query is executed against configured OpenAlex, Crossref, and
  Semantic Scholar metadata providers; Semantic Scholar also supplies its
  throttled public pool when no key is configured. A provider failure does not
  discard results returned by another provider. Validated results carry typed
  DOI, OpenAlex, Semantic Scholar, arXiv, or PubMed identity; records sharing
  any identifier collapse into one inspectable multi-provider result. Saving
  imports reviewed CSL JSON into the private Library, after which ordinary
  project-use and citation workflows apply.
- Model connection settings discover live model identifiers from the standard
  OpenAI-compatible `/models` route and populate an explicit model selector
  instead of hardcoding a catalog. Discovery is explicit, bounded,
  loopback-only, and available through the same optional companion when
  provider CORS blocks direct browser access. Direct and forwarded local-model
  discovery is credential-free. Codex and authenticated HTTPS gateway
  companions require a browser-to-companion bearer token and expose the
  configured model without upstream model discovery. A saved local choice remains
  visible before refresh; successful discovery replaces stale choices with
  identifiers reported by the configured endpoint.
- One bounded model-provider settings component owns connection, endpoint,
  model, reasoning, and tab-scoped companion token values, saved-value
  validation, live option presentation, discovery progress, opening its
  enclosing preferences menu, connection-control focus, provider construction,
  and typed change and discovery intents. Only connection, endpoint, model, and
  reasoning persist in local storage. The Codex and gateway tokens use distinct
  session storage keys and go only to their corresponding loopback companion
  connection. The workspace coordinator
  retains generation workflows, provider failure presentation, and assistant
  status policy.
- The npm companion executable accepts an explicit local env file and runs the
  forwarding backend outside the checkout. The authenticated gateway profile
  requires an upstream API key, a fixed HTTPS completion URL, one exact model
  ID, and an independent browser token. The companion forwards validated
  writing requests from the allowlisted browser origin using the local
  network and upstream key. The browser uses the ordinary loopback companion
  endpoint. A configured model listing establishes companion access and a
  completion verifies upstream reachability and authentication.
- One bounded assistant workflow status component owns operation-specific
  attribution and initial status copy, subsequent live status presentation,
  selected evidence keys and their count or limit status, reconciliation
  against the current allowed key set, ordered model-evidence items and version
  references projected from canonical annotations and claims, the ordered
  annotation-only item and version subsets required by claim drafting, and
  operation-specific target and evidence requirement validation,
  synchronization guidance, generation-start copy, plus typed evidence and
  connection intents. The workspace coordinator supplies canonical snapshot,
  target, evidence, and document-stability inputs and retains evidence
  navigation, settings authority, provider discovery, generation, and the
  policy that selects result-specific and subsequent status messages.
- Connection diagnostics distinguish a direct browser/CORS failure from an
  unavailable companion. Bounded companion error details and targeted guidance
  for origin rejection or an incomplete chat-completions URL remain visible in
  both discovery and generation status.
- Generation requests use JSON Schema response formats for passage revisions
  and claim drafts. The adapter accepts plain replacement text as a
  compatibility fallback, but rejects malformed or unexpected JSON envelopes.
- Reasoning effort is an explicit transient model setting. Focused writing
  operations default to `none` for responsive local inference, while low,
  medium, high, and provider-default behavior remain selectable.
- The browser adapter permits HTTP(S) loopback endpoints only, omits browser
  cookies, rejects redirects, aborts after 120 seconds, and reads at most 256
  KiB of OpenAI-compatible JSON. Requests remain credential-free except when
  the explicit Codex connection supplies its tab-scoped bearer Authorization
  header. The page CSP exposes the same IPv4, localhost, and IPv6 loopback
  boundary.
- The adapter uses the shared request-local bounded response reader with fatal
  UTF-8 decoding while retaining distinct empty-body, malformed-JSON, and
  oversized-response errors.
- When direct browser access is blocked by provider CORS or browser networking,
  the companion started by `npm run dev` exposes the same OpenAI-compatible path at
  `127.0.0.1:8790`. The user explicitly starts it with a fixed loopback
  upstream and allowed Kirjolab origin. It binds only IPv4 loopback, treats
  `localhost`, `127.0.0.1`, and `::1` as browser aliases only at the configured
  scheme and port, validates task shape, permits bounded CORS/private-network
  preflight, rejects redirects, and caps request and response bodies at 256 KiB.
- The companion selects exactly one startup backend. Its default
  `openai-compatible` backend retains credential-free forwarding to a fixed
  loopback provider. Its `codex` backend requires a fixed model, a high-entropy
  bearer token, and a separate regular-file-authenticated Codex home that
  rejects caller instructions, custom configuration, skills, plugins, MCP
  servers, hooks, and rules. It forces a synthetic environment and creates one
  fresh empty request directory and read-only SDK thread at a time with tools,
  network, web search, approvals, and history disabled. Structured results are
  returned through the existing OpenAI-compatible envelope; all errors and
  responses remain bounded. Codex authentication stays local, but the selected
  writing inputs are sent to OpenAI under the active account's policy and usage.
- `npm run dev` supervises the Worker and, when an upstream or Codex provider is
  configured, the companion as one local session. It loads local operator
  configuration from the ignored project-root `.env`, strips every
  `KIRJOLAB_MODEL_*` and `KIRJOLAB_CODEX_*` value from the Worker child,
  disables Wrangler's automatic `.env` discovery, and shuts the sibling down
  when either process exits. Worker-local values remain in `.dev.vars`. A
  checked-in `.env.example` documents the supported variables, explicit process
  variables take precedence, and `npm run model:companion` remains a standalone
  troubleshooting path.
- Only the resolved passage, instruction, and chosen evidence snapshots enter
  the operation prompt; the adapter also sends the configured model identifier.
  No unrelated manuscript text is transmitted.
- The provider returns bounded replacement Markdown, never a complete document
  or a direct mutation.
- Candidate creation verifies current manuscript revision/exact text and every
  evidence reference/version, then persists a Yjs-relative target, immutable
  evidence snapshots, instruction, provider/model, and replacement.
- Append-only document-room migration 8 replaces the pre-launch
  whole-document candidate table and discards its derived rows; no legacy
  whole-document candidate is interpreted under the targeted contract.
- `POST /api/workspaces/{id}/candidates` accepts only the fixed
  `revise-selection-v1` operation shape. Apply and reject remain separate
  authorized candidate actions.
- Review presents before, after, and navigable evidence together.
- One bounded candidate-review component owns before/after and provenance
  presentation, live collaboration/decision availability, decision progress,
  and local scroll state. It emits typed apply, reject, and evidence-navigation
  intents; the assistant-generation presenter owns candidate applicability
  projection and workflow transitions. Canonical edits and source navigation
  remain with the application coordinator.
- The operation UI is the permanent Writing assistant Context tab associated
  with the authoring workflow. Passage selection, instruction, and evidence are
  primary; endpoint and model connection fields remain available under
  secondary settings instead of occupying persistent chrome.
- One bounded result component owns transient table, clarity, ideation,
  phrasing, rewrite, and reference-discovery presentation plus local input and
  save-progress state. It owns table generation, returned-shape validation, and
  GFM serialization plus clarity, ideation, and phrasing provider requests
  because their complete output lifecycles remain transient in that component.
  For reference discovery it also owns model query formulation, registry
  transport and response validation. Its discovery cards project validated
  results through the shared CSL projection and import adapter and own
  duplicate-submit gating, retryable failures, stale-response rejection, and
  refresh-pending state. It emits typed intents or refresh outcomes. The
  candidate-list component owns revision and claim-draft provider calls and
  their typed persistence because those results immediately become candidate
  resources. XState transitions, authorized target and evidence derivation,
  generated-candidate refresh-before-open, decision refresh and recovery, and
  cross-panel workflow status belong to the assistant presenter. It delegates
  canonical Markdown edits, refresh execution, context-state mutation,
  Research-rail navigation, and notice presentation directly to their bound
  Insert-menu, refresh, Context, rail, and toast owners.
- The assistant keeps a visible **Choose evidence** action beside its status.
  It opens the Research rail, expands the collection containing the first
  available grounding control, and focuses that control; an empty project
  explains that a highlight or claim must be created first.
- The editor-status owner retains the active manuscript caret or selection as
  Yjs-relative positions and refreshes it after keyboard movement, pointer
  clicks, selections, and edits. It resolves typed target, caret, and non-empty
  passage projections for consumers. Editor chrome always reports its file and
  line, while the existing highlight layer paints the local target after
  textarea focus moves into Context. Switching files creates a new caret at
  that file's start.
- Each candidate can open one stable resource-keyed Context tab. Tab lifecycle
  and scroll remain local while the candidate and its provenance are shared
  authorized workspace state.
- Apply requires a pending, current, exact candidate and splices only the target
  range; reject never changes canonical source.
- `draft-claim` captures one to twelve current annotations, one bounded
  instruction, and a researcher-selected `supports`, `contradicts`, or `extends`
  relation before provider I/O.
- The provider returns one bounded proposition and optional working note under
  `draft-claim-v1`; it never chooses or changes the evidence relation.
- A claim-draft candidate persists immutable annotation snapshots, provider and
  model identity, instruction, relation, proposition, and note without a
  manuscript target.
- Applying a current claim draft revalidates every annotation version and
  atomically creates an ordinary claim, its evidence links, a project revision,
  and accepted candidate status. Rejection creates no claim.
- The hosted Worker never attempts to reach a browser-local model endpoint.

### Anti-Patterns

- Do not send or persist a whole-document replacement for a passage operation.
- Do not accept untyped or unknown evidence ids.
- Do not reconstruct candidate evidence from mutable current resources alone.
- Do not apply stale, collapsed, or inexact targets.
- Do not let provider-specific response shapes enter the domain API.
- Do not draft a claim from another claim, infer its evidence relation, return a
  batch of proposals in the first slice, or create a claim before review.
- Do not let the browser choose or override the companion's upstream, expose
  the companion on a non-loopback interface, or allow wildcard origins.
- Do not add chat, RAG, embeddings, automatic citations, or direct model writes
  in this slice.
- Do not retrieve corpus or Academic Phrasebank content at runtime or expose
  model alternatives as direct insertion actions.
- Do not persist a mandatory Toulmin form, treat contradictory evidence as an
  exception condition, or let a model author the reasoning and limits that the
  claim stress test asks the researcher to supply.

## Contract

### Definition of Done

- [x] A researcher can select prose or target the sentence, paragraph, or
      section at the remembered caret, choose annotation/claim evidence, and
      add a bounded revision instruction.
- [x] The browser invokes a provider-neutral operation through the local
      OpenAI-compatible adapter.
- [x] An explicitly started local companion can bridge the same operation when
      direct browser-provider access is unavailable.
- [x] A candidate persists a typed immutable base and targeted replacement.
- [x] Review shows original, replacement, and linked evidence without a raw
      whole-document proposal.
- [x] Apply changes only the verified selected range; reject changes no source.
- [x] Stale manuscript or evidence input creates or applies no candidate.
- [x] Unit, Workers-runtime, and browser tests cover the reviewed lifecycle.
- [x] A researcher can draft one claim from selected annotations without a
      manuscript selection.
- [x] Review shows the proposed proposition, working note, chosen relation, and
      immutable source annotations.
- [x] Applying creates the normal claim and evidence links only when every
      annotation version is current; rejecting creates no claim.
- [x] Unit, Workers-runtime, and browser tests cover the claim-draft lifecycle.
- [x] A researcher can run a one-question clarity drill on the visible target,
      answer in their own words, and choose among two to four precise rewrites.
- [x] A chosen clarity rewrite enters the ordinary exact before/after candidate
      review and cannot bypass stale-target validation or explicit apply.
- [x] A researcher can stress-test a visible claim against selected evidence,
      answer separate reasoning, scope, and exception questions, and promote
      one of two to four bounded rewrites into ordinary exact review.
- [x] A researcher can compare three to five distinct directions for the current
      manuscript context and promote one complete draft into exact review.
- [x] A researcher can describe a 2–8-column, 1–100-row table through structured
      fields, preview deterministic GFM, and explicitly insert it at the caret or
      replace the visible selection.
- [x] A researcher can derive a focused query from the current claim, inspect
      DOI-verifiable provider records, and explicitly save one to the Library.
- [x] A researcher can choose a rhetorical purpose, compare three to five
      contextual phrasing alternatives, and promote one into exact candidate
      review without directly changing the manuscript.
- [x] A researcher can enable automatic paragraph-purpose analysis for the
      current session and receive bounded advisory hints after a typing pause.
- [x] Hidden or composing views suspend guide analysis, and edits, context
      changes, and changed provider settings discard obsolete results.

### Regression Guardrails

- Provider requests must omit unrelated manuscript text and reject redirects
  outside the validated endpoint.
- Provider output, instructions, identifiers, and evidence sets remain bounded.
- Candidate provenance must be server-validated against known same-workspace
  resources and exact evidence versions.
- Targeted revision evidence may be empty only for operation flows that declare
  evidence optional; every supplied reference must still be typed, unique,
  current, same-workspace, and captured immutably.
- Candidate creation and application use conservative source-revision equality.
- Target identity resolves only through its Yjs-relative anchor; offsets and
  quotes remain provenance rather than navigation fallback.
- Contextual actions must resolve the visible local authoring target and must
  never fall back to a stale numeric caret from another file.
- A non-empty researcher selection must override broader assistant scope; a
  collapsed caret must use the operation's declared deterministic scope.
- Apply and accepted status persist atomically and preserve surrounding Yjs
  identities through a range-only splice.
- Provider errors and candidate rejection leave canonical Markdown unchanged.
- Paragraph analysis remains observational: it cannot create candidates, alter
  manuscript text, supply evidence judgments, or bypass explicit review for a
  later revision. Its prompt treats manuscript context as untrusted data.
- Assistant generation and candidate decisions are mutually exclusive machine
  states; stale, failed, or superseded transient results cannot continue their
  prior operation.
- The assistant presenter binds the Context owner directly. Candidate decisions
  re-present assistant Context and refresh presenter availability internally;
  rejection also activates assistant Context without a coordinator round trip.
- Result presentation must not acquire model, candidate, manuscript, or Library
  mutation authority; every continuation or mutation crosses a typed intent to
  the assistant presenter and then a typed application effect where canonical
  state or refresh execution is required.
- The companion must require one exact origin and a fixed credential-free
  loopback upstream, and it must fail closed on invalid shape, size, route,
  method, media type, redirect, timeout, or network response.
- Model discovery must derive `/models` from the configured completion route,
  return at most 256 bounded unique identifiers, and never broaden the allowed
  upstream origin.
- Structured revision JSON may contain only `replacement`; structured claim
  JSON may contain only `text` and `note`. A provider-created generic wrapper
  must never be inserted into manuscript prose.
- Claim drafts must use annotations only, contain one to twelve unique evidence
  snapshots, and retain the researcher-selected relation unchanged.
- Claim propositions are required and bounded to 2,000 characters; working
  notes are optional and bounded to 8,000 characters.
- Claim-draft acceptance must be atomic and must fail without changing candidate
  or claim state when any source annotation is stale or missing.
- Clarity diagnosis must ask exactly one question and produce no rewrite. The
  follow-up must contain the captured target, question, and bounded researcher
  answer and return only two to four typed rewrites.
- Claim stress testing requires one to twelve evidence resources. Its first
  response contains exactly three bounded assessments and questions and no
  rewrite; its follow-up requires three bounded researcher answers and returns
  only two to four typed rewrites. The model must not supply missing reasoning,
  invent counterevidence, or emit an argument-quality score.
- Ideation must return three to five typed ideas, each with a title, concrete
  direction, and complete bounded replacement. An unchosen idea is never
  persisted and a chosen draft never writes directly to canonical prose.
- Table generation must never trust model-authored Markdown. Returned caption,
  columns, rows, cell bounds, and dimensions are validated before deterministic
  serialization; insertion fails after any intervening manuscript revision.
- Reference-query output may contain only search terms and a rationale. Titles,
  authors, dates, venues, abstracts, URLs, and DOI identities must come from a
  validated external metadata response, and no result is saved automatically.
- Phrasing guidance may contain at most five purpose-matched vetted patterns and
  no source metadata or excerpts. The model must return three to five bounded,
  distinct complete alternatives; only a chosen alternative may be persisted.

### Scenarios

**Scenario: Evidence grounds a selected revision**

- Given: synchronized prose and at least one current annotation or claim
- When: the researcher requests a revision and the local provider responds
- Then: Kirjolab stores a pending targeted candidate with the exact evidence
  basis and shows a focused review

**Scenario: Researcher applies a reviewed replacement**

- Given: a pending candidate still matches its source revision and target
- When: the researcher applies it
- Then: only the target passage is replaced and the candidate becomes accepted

**Scenario: Operation base changes while the model works**

- Given: a provider request is in flight
- When: the manuscript or selected claim version changes before persistence
- Then: candidate creation fails as stale and no candidate or source mutation is
  stored

**Scenario: Provider does not allow direct browser access**

- Given: the researcher explicitly starts the companion with a fixed local
  provider and exact Kirjolab origin
- When: the browser sends the typed operation to the companion endpoint
- Then: the companion validates and forwards only that bounded request and the
  normal candidate review/apply boundary remains unchanged

**Scenario: Annotations become a reviewed claim draft**

- Given: one or more current project annotations and a researcher-selected
  evidence relation
- When: the local provider returns one proposition and optional note
- Then: Kirjolab stores a pending claim-draft candidate with immutable evidence
  snapshots and creates no canonical claim

**Scenario: Researcher accepts a current claim draft**

- Given: a pending draft whose annotations still match their captured versions
- When: the researcher applies it
- Then: one normal claim and its evidence links are created atomically and the
  candidate becomes accepted

**Scenario: Claim evidence changes before acceptance**

- Given: a pending claim draft
- When: a selected annotation changes or disappears before apply
- Then: acceptance fails as stale and neither claim nor evidence link is created

**Scenario: Fuzzy language becomes a reviewable revision**

- Given: a visible sentence, paragraph, section, or explicit selection
- When: the researcher answers the drill's single clarification question and
  chooses one proposed wording
- Then: Kirjolab opens an ordinary targeted candidate with the original passage,
  chosen replacement, captured provenance, and no canonical source change

**Scenario: Researcher stress-tests an evidence-backed manuscript claim**

- Given: a current visible claim and one or more selected annotation or claim
  evidence resources
- When: the researcher answers the reasoning, scope, and exception questions
  and chooses one proposed replacement
- Then: Kirjolab opens an ordinary evidence-bearing targeted candidate while
  the questions, answers, unchosen alternatives, and canonical Markdown remain
  unchanged

**Scenario: One direction advances from ideation**

- Given: a current manuscript section and an optional set of evidence resources
- When: the researcher generates directions and promotes one idea
- Then: the chosen complete draft opens as a targeted candidate while the other
  transient ideas and canonical manuscript remain unchanged

**Scenario: Structured table becomes portable syntax**

- Given: a visible insertion target and valid structured table requirements
- When: the local provider returns the same bounded table shape and the
  researcher approves the rendered GFM
- Then: Kirjolab inserts only the validated deterministic syntax if the captured
  manuscript base is still current. The editor insertion owner projects the
  captured passage replacement and final caret; the workspace coordinator
  applies that projection through Yjs.

**Scenario: A claim yields verifiable reference candidates**

- Given: a visible manuscript claim and an available scholarly metadata provider
- When: the model formulates a query and providers return identified records
- Then: Kirjolab merges shared identities, labels every contributing provider,
  links a stable identifier for verification, and saves nothing until the
  researcher explicitly imports a chosen record to Library

**Scenario: A rhetorical move yields reviewable alternatives**

- Given: a visible manuscript target and an independently authored rhetorical
  purpose
- When: the researcher requests phrasing help and chooses one alternative
- Then: only the chosen complete draft opens as a targeted revision candidate
  while canonical Markdown and the other transient alternatives remain unchanged
