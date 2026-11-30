# Feature: Shared Reference Library

The [PDF citation-key history](../../docs/adrs/README.md#pdf-citation-key-refinement) traces how ADR-076, ADR-083 and ADR-154 changed key refinement and links the current answers to the Library and project-alias tests.

## Blueprint

### Context

Researchers reuse sources, corrections, notes, PDFs, highlights, tags, and
reading state across papers. A project-local bibliography duplicates that
memory and makes citation aliases compete with stable source identity.

### Architecture

- `ReferenceLibrary` is a SQLite-backed Durable Object keyed by the verified
  owner's identity. It is the authority for bibliographic records and private
  research material; a `DocumentRoom` never becomes the library owner.
- Each source has a stable UUID independent of DOI, title, filename, and
  project citation aliases. DOI is normalized and preferred for likely-duplicate
  identity; records without DOI use a normalized title/year/first-author
  fingerprint and remain reviewable.
- Each source also has one unique author-facing reference key. New
  keys prefer normalized first-author surname plus publication year, add a
  topical suffix for collisions, and use explicit `source`/`undated` fallbacks
  when intake metadata is sparse. A PDF-origin key remains refinable after
  project linking and may improve with manual or reviewed metadata. Matching
  generated project aliases and canonical citations follow the refinement;
  custom or colliding aliases remain unchanged. Imported and non-PDF keys
  become final when exposed to a project. UUIDs remain the relational identity.
- Library tools report possible duplicates only for equal normalized DOI or an
  exact normalized title, year, and first-author surname. Conflicting non-empty
  DOIs are never candidates. Detection is read-only; the owner explicitly
  chooses the canonical record for each merge.
- `POST /api/library/reconciliation/merge` revalidates the match and optimistic
  timestamps in the owner Library authority. One synchronous transaction moves
  artifacts, notes, highlights, PDF markups, tags, collections, reading state,
  PDF reference reviews, and citation assertions; fills only missing canonical
  metadata with provenance; and soft-deletes the duplicate. A duplicate with a
  project dependency, web-capture history, or research share is blocked until
  the owner removes that external dependency.
- Type-specific required fields follow common BibTeX entry types. DOI is not
  universally required. Every editable metadata field stores method, capture
  time, and actor provenance.
- BibTeX is bounded interchange and derived export, not live authority.
  Import retains the incoming key only as a suggested project alias.
- Human-facing titles, authors, and venues decode protective BibTeX braces and
  common accent markup for display, accessible names, search, and sorting. The
  stored metadata and derived BibTeX retain their round-trip-safe source text.
- A project links a stable library identity through one case-insensitive local
  citation alias and a bounded bibliographic snapshot. Alias rename rewrites
  exact `:cite[...]`, `:citet[...]`, and `:citep[...]` keys across all project
  files in the same revision.
- Project duplication and revision seeding register the destination project's
  copied reference identities before publishing it. Failed copies remove any
  partially registered dependency rows.
- [Native project import](../project-interchange/spec.md) previews strong
  Library matches, creates missing records and project dependencies in one
  Library transaction, and preserves exported project snapshots and aliases.
  Reusing a match never updates its metadata or private research. Distinct
  project references that collapse to one Library identity, deleted matches,
  or changed preview mappings require reconciliation before creation. Failed
  imports remove their dependency rows and delete only newly created,
  unchanged, otherwise-unused Library records.
- Project bibliography text is derived from linked snapshots. Normal export
  includes only aliases cited by composed `main.md`; archival export may use
  every explicit project link.
- The derived BibTeX projection remains internal collaboration state and an
  explicit import/export boundary. It does not appear in the Files or Research
  rails and never becomes an editable library authority.
- Existing workspace BibTeX migrates lazily and idempotently into the owner
  library, then becomes project links and derived bibliography.
- A bounded light-DOM reference-import control owns BibTeX and CSL JSON file
  selection, file reads, import destination, transport, duplicate-submit gating,
  local failures, input reset, and refresh-pending state. In a project, BibTeX
  defaults to **This project**: one file import uses the existing owner-only
  `POST /api/workspaces/{id}/bibliography/import` boundary to import into the
  canonical Library and link every imported source to that project. Existing
  library matches are reused, existing project links are synchronized without
  duplication, and incoming keys suggest project aliases under the existing
  collision checks. Import never inserts manuscript citations.
- **Library only** keeps BibTeX intake private through `POST /api/library/import`.
  Standalone `/library` has no project destination; CSL JSON remains explicitly
  labelled Library-only intake. Selecting a destination does not change the
  scope of PDF or website intake. Destination choice survives refreshes in the
  same project and resets when project context changes; it is not persisted.
- The import control validates a project import's canonical workspace response
  and includes it in the typed successful refresh request. The workspace
  coordinator applies that snapshot before refreshing the canonical Library,
  clears other filters, shows linked references after a project import or all
  references after a Library-only import, applies toast policy, and acknowledges
  completion before another import. Failed imports display the server error
  locally and permit retry without reporting success.
- A PDF upload creates a provisional `misc` source immediately, derives only a
  title from its filename, assigns its provisional reference key, and attaches
  the private artifact atomically. Researchers may enrich metadata later;
  automatic services may suggest values but never fabricate or silently accept
  them.
- A DOI-backed source without a PDF may explicitly discover a provider-declared
  open-access copy, review its location, license, and manuscript version, and
  import it through the fingerprint-verified server acquisition contract in
  `specs/open-access-pdf-acquisition/spec.md`. The owner-only artifact attaches
  atomically to the existing source and enters both PDF analysis queues.
- The browser may coordinate an ordered batch of at most 20 PDFs through the
  same atomic upload endpoint. Per-file failure does not stop later uploads;
  only failed files remain in an ephemeral retry queue. Batch intake performs no
  metadata extraction or provider lookup.
- A bounded upload control owns file selection, drag-and-drop acceptance,
  ordered batch execution, upload transport and response validation, partial
  failure, duplicate-submit and refresh-pending state, input reset, and guarded
  retries. Its bound companion status component owns queue progress, per-file
  outcomes, duplicate-source reveal actions, retry availability, busy and error
  presentation, and the ephemeral failed-file retry selection. The upload
  control emits typed notice or refresh-pending outcomes. The workspace
  coordinator retains canonical Library refreshes, duplicate-source navigation,
  and toast policy, then acknowledges the upload control so another batch may
  begin.
- A bounded light-DOM queue owns the count, visibility, reference choices,
  identification request, duplicate-submit gating, local progress and
  retryable failure state, and refresh-pending acknowledgment for legacy PDF
  artifacts that are not attached to a source. It derives that artifact subset
  and the available choices from the canonical Library snapshot. The workspace
  coordinator retains canonical Library refresh and toast policy. New uploads
  still create their provisional source atomically and normally bypass this
  compatibility queue.
- A bounded Library tools menu owns portable-archive file selection and reset,
  restore transport, duplicate-submit and refresh-pending state, local restore
  failures, export links, citation-network and archived-reference controls,
  canonical archived-reference visibility and local toggling, and typed refresh,
  navigation, and filter outcomes. The workspace coordinator reads that
  visibility when loading the Library and retains citation-network opening,
  canonical Library refresh, and notification policy.
- Linked PDF records may preview bounded, provider-specific OpenAlex, Crossref,
  DataCite, and Semantic Scholar candidates inline according to configured
  provider order. Records are grouped by normalized DOI before the researcher
  chooses one source per field. Acceptance refetches and verifies every selected
  provider, then commits the mixed fields once with provider-specific
  provenance. This may improve a PDF-origin refinable key before or after it is
  linked to a project.
- One bounded discovery-search component owns query inputs, publication-type
  choices, the provider request, response validation, search progress,
  result-count copy, and typed validated-result events. Its bounded sibling
  owns result presentation, metadata-to-CSL projection, import transport,
  per-result duplicate-submit gating, local progress and retryable failures,
  refresh-pending state, and a typed refresh outcome. Their composed Library
  workspace routes results and completed outcomes while the application
  coordinator retains canonical Library refresh and toast policy.
- One bounded filter component owns Library query and facet values, dynamic
  type choices, validated defaults, canonical reference filtering,
  project-linkage projection from canonical project-reference inputs, result
  counts, and reset behavior. A composed light-DOM Library workspace combines
  its owned Library snapshot with canonical project-reference and research-share
  inputs, synchronizes the resulting reference list, citation network, and
  unidentified-PDF queue, rerenders on filter changes, and owns focused-
  reference reveal. It encompasses discovery, reference import, PDF
  upload and status, web capture, tools, filters, results, citation network, and
  the unidentified-PDF queue; owns their sibling bindings and archive/capture
  delegation; and routes their outcomes through narrow coordinator callbacks.
  Nested project-reference and research mutation events stay inside this
  composite and resolve through the same callback boundary. The application
  coordinator retains canonical loading, cross-feature navigation, snapshot
  application, refresh execution, comparison effects, and notification
  presentation.
- Direct publication-management navigation is one Library-workspace lifecycle:
  activate the Library context, request canonical refresh, recover archived
  visibility when needed, focus the available reference, and emit a standalone
  route only after successful focus.
- A bounded light-DOM reference summary owns each result's display title,
  compact metadata, primary-PDF summary activation, project-link state, link
  and unlink transport,
  canonical workspace-response validation, and typed completed mutation
  outcomes. The workspace coordinator retains PDF presentation, canonical
  snapshot application, metadata editing and refinement, and Library refresh
  policy.
- A bounded light-DOM personal-fields block owns each source's tag, collection,
  reading-state, archive-state, and private-note form values; their request
  payloads and lifecycles; archive confirmation; duplicate-submit gating; and
  local retryable failures. It emits a typed successful-refresh outcome. The
  workspace coordinator retains canonical Library refreshes and notification
  policy.
- A bounded light-DOM metadata editor owns manual bibliographic values,
  refinement progress, PDF suggestions, grouped scholarly-provider matches,
  work and field selections, PDF extraction, provider preview and acceptance,
  refinement workflow state, manual and reviewed local persistence, and typed
  refresh and notice outcomes. The workspace coordinator retains canonical
  refreshes and notification policy; metadata components never receive or
  return raw DOM targets.
- A bounded light-DOM PDF-row component owns attached-artifact presentation,
  signed-in member access context, rights choices, primary-versus-secondary
  refinement availability, rights persistence, duplicate-submit gating, local
  retryable failures, and typed navigation, refinement, and refresh outcomes.
  The enclosing reference list routes a refinement intent to the metadata
  editor in that same reference row. The workspace coordinator retains PDF
  presentation, canonical Library refreshes, and notification policy.
- A bounded light-DOM research-row component composes attached PDFs with
  private notes, highlights, and web captures; owns share state, capture
  diagnostics, downloads, comparisons, project-pin availability, recapture
  presentation, share and revoke transport, project-pin transport, canonical
  workspace-response validation, and completed mutation outcomes. The workspace
  coordinator retains snapshot application, refreshes, and notification policy.
  Component updates, including nested PDF rows, finish before Library scroll
  restoration.
- A bounded light-DOM reference-list component owns result and empty-state
  rendering, per-reference detail expansion, composition of summary, metadata,
  personal-field, PDF, and research rows, nested update settlement, and
  addressed-card focus. It handles row-local PDF refinement without exposing
  the row or metadata editor DOM. Cross-feature child actions continue bubbling
  to the workspace coordinator, which retains canonical filtering, requests,
  refreshes, and notification policy.
- Tags, notes, highlights, reading state, artifact rights, archive state, and
  deletion impact remain library-owned.
- An authenticated project member may stream PDFs attached to the project
  owner's linked references through a project-scoped read-only endpoint. The
  endpoint exposes bounded display metadata, never owner object keys or general
  Library state. Unlinking the reference or removing membership revokes future
  access; public read-only and edit bearers never receive this capability.
- A signed-in contributor can explicitly link their own Library source to a
  selected project reference or publication. The project stores a durable
  source link with the verified contributor identity, target publication, and
  private source UUID; it retains revoked link provenance. The UI warns that
  all PDFs currently or later attached to the source become readable by
  signed-in project members. Contributors cannot change another member's
  Library. A contributor or project owner can revoke the project link without
  deleting the private source, its PDFs, or the project citation.
- The project PDF catalog reads bounded current attachments from each active
  source link and returns display metadata without R2 keys or unrelated
  Library records. Every byte read checks live project membership, active
  source link, current attachment, and verified owner. A contributor leaving
  the project loses the link's byte access. Public share bearers never receive
  this catalog or its downloads.
- PDFs with the same project publication and verified SHA-256 fingerprint form
  one stable reader choice. The server prefers the current member's authorized
  copy for display and download, then a deterministic remaining copy. It
  preserves separate Library artifacts and link provenance. When the member
  owns the chosen copy, the client opens its private artifact so their
  annotations remain available.
- Archiving a reference requires explicit confirmation that names the target
  and explains that it will leave the active Library until restored. Cancelling
  confirmation performs no mutation; restoring an archived reference remains
  immediate.
- Web sources are stable records keyed by normalized canonical URL. Every
  access appends an immutable bounded snapshot with exact timestamp, content
  hash, retrieval metadata, diagnostics, and private raw/readable R2 objects.
  Existing project pins never advance during ordinary library refresh.
- Bounded web source capture and snapshot-comparison components own local URL
  input, reset behavior, capture and comparison requests, Valibot-backed
  comparison-response validation, duplicate-submit state, progress and failure
  presentation, and readable-text comparison presentation. The workspace
  coordinator retains persistence refreshes and user-notification policy.
- Source-to-source citation relationships are stored as provenance-bearing
  assertions between stable reference UUIDs. Confirmed, extracted, inferred,
  and conflicting derived states remain distinct from project manuscript
  `cites` links; researcher review never erases captured provenance.
- The bounded citation-network panel owns manual source and relationship
  choices, network and assertion presentation, and typed record and review
  intents. Its containing workspace owns the latest validated network and
  expansion snapshots, loading, filtering, request generations, validation,
  prompts, provenance-bearing mutations, and local failures while composing the
  shell and panel. The workspace coordinator retains canonical Library refresh
  and notification policy through typed outcomes.
- A DOI-backed trail offers separate backward and forward discovery rounds.
  Backward expansion retrieves at most 128 DOI references from Crossref;
  forward expansion retrieves at most 128 DOI-backed citing works from Semantic
  Scholar. Known forward candidates create assertions from the citing work to
  the seed. Unknown candidates remain transient until an explicit save
  revalidates the direction, response fingerprint, provider membership, and
  full metadata before one atomic reference-and-assertion mutation.
- The library is a permanent, non-closable tab beside Preview in the project's
  research-context pane. Activating it refreshes the authorized owner snapshot
  without opening a modal or mutating project state.
- The editor Library initially filters to references linked to the current
  project, including uncited sources. **Filter → Project → Linked or unlinked**
  exposes the full private Library for reuse. The Filter summary identifies the
  current scope. Deliberate filter choices survive refreshes in that project;
  entering another project restores the linked default. Standalone `/library`
  initially shows all private references. An explicit reference reveal may clear
  linkage filters so the requested source remains reachable. Successful private
  PDF, website, and discovery intake clears filters and shows all references so
  a newly added, unlinked source can be inspected and connected to the project.
  This project-first
  workflow follows
  [ADR-242](../../docs/adrs/implemented/ADR-242-scope-reference-imports-to-active-project.yaml).
- `/library` exposes the same private Library and kind-qualified PDF reader
  without opening a project. This mode must not fetch a workspace snapshot,
  connect a collaboration socket, restore manuscript state, or expose project
  linkage and sharing actions. A PDF can be imported, privately annotated, and
  exported from this surface through the existing owner-library contracts.
- Standalone PDFs have stable `/library/pdfs/{artifactId}` locations. Opening a
  PDF pushes history, page changes replace that location with an optional
  `page` query, direct navigation restores the authorized artifact, and Back
  returns to `/library` without creating project or collaborative state.
- The standalone reader's browser title is the active article's saved
  bibliographic title followed by ` · Kirjolab`, using the same readable BibTeX
  formatting as the Library. Missing or blank titles fall back to the PDF
  filename. Article switches and canonical Library refreshes update the title;
  returning to the Library or losing access to the artifact restores
  `Library · Kirjolab`.
- The default Library view keeps one **Add reference** control with PDF and
  website intake first. BibTeX and CSL JSON remain secondary, explicitly named
  reference-file imports without intake-time metadata overrides. Search stays
  visible; filters and maintenance tools use separate compact menus. References
  render as dense two-line rows suitable for large collections, while metadata,
  organization, reading state, and attached research remain available through
  per-reference progressive disclosure. A reference with an attached PDF makes
  its title-and-metadata summary a native keyboard-operable action that opens
  the row's primary PDF directly, without expanding metadata details.
  References without an artifact keep that summary noninteractive; **Find PDF**,
  **Trail**, project actions, and **Details** retain their independent behavior.
- Every metadata, organization, reading-state, and private-note control in the
  per-reference disclosure has a stable identifier and a reference-qualified
  accessible name. Placeholder text is guidance, not the control's only label.
- An attached private PDF opens from its library record in a kind-qualified
  context tab. Reading uses the owner-private stream and local page state. Text
  selection creates only an ephemeral private-highlight draft. The annotation
  pane remains closed while a selection pointer is active; selection changes
  then settle briefly, with additional time for iPad handles to establish the
  complete range. Fragmented browser rectangles coalesce into continuous
  visual-line geometry.
  An explicit save records its artifact, page, quote, optional comment, and
  bounded normalized selection rectangles in the owner library
  without adding, sharing, or annotating the artifact in a project.
  The reader offers single-page and continuous-scroll display modes. Continuous
  mode presents a one-page-wide vertical column, keeps rendering bounded around
  the visible pages, tracks the page nearest the reading focus, and remembers
  the researcher's display preference. Page controls and arrow-key navigation
  scroll to page boundaries in continuous mode. The current-page indicator is
  directly editable for a bounded Enter-to-jump page number. Saved private notes
  and drawings appear at their owning-page coordinates in single, continuous,
  and spread layouts. Selecting Select, Note, or Draw preserves the current
  display mode and its remembered preference; note placement and drawing resolve
  normalized coordinates against the flowing page under the pointer.
  The reader exposes Cmd/Ctrl+F text search across the complete native PDF text
  layer, returning bounded page contexts and occurrence counts with direct page
  jumps. Parsed bibliography entries separately expose conservative semantic
  usage trails: numeric and author–year mentions retain their page and source
  line so a researcher can inspect every detected place where that specific
  reference is used. This semantic trail does not claim exhaustive citation
  matching and remains distinct from literal document search.
  A collapsible document map resolves the PDF outline to direct page jumps,
  renders bounded lazy page previews as browser-generated JPEG data images, and
  stores private per-document page bookmarks in local browser storage. The
  application image policy permits those in-memory previews without widening
  script or style sources. Outline absence does not prevent thumbnail or
  bookmark navigation.
  A fingerprint-qualified `pdf-text` artifact analysis extracts native text for
  up to 200 pages and rasterizes at most 40 pages lacking meaningful native text
  for server-side OCR through the configured Workers AI binding. Persisted page
  text records whether it came from the native layer or OCR. Literal search
  falls back to this private server artifact when a Library PDF has no usable
  native text; partial bounded analyses declare truncation.
  The private annotation index searches quotation and note text, filters by
  annotation kind and exact page, reports the visible result count, preserves
  direct page actions, and exports a page-ordered Markdown summary without
  changing or sharing the underlying annotations.
  The reader starts in Fit page so the whole page is visible even on wide
  displays. The fit control cycles through fit page, actual size, and fit width
  within the selected display mode. Manual zoom ranges from 50% to 400% of
  the selected fit. Reading controls also provide clockwise rotation and a
  two-page spread with the cover alone on the right. Spread and continuous
  layouts retain bounded rendering,
  links, text selection, page
  tracking, and page-local private markup without coupling annotation tools to
  display preferences.
- Saving a text selection whose normalized rectangles overlap a saved
  highlight on the same artifact page extends that stable highlight instead of
  creating a second resource. Geometry, quotation text, and distinct comments
  are combined within their existing bounds. Non-overlapping selections remain
  separate highlights.
- A successful PDF intake automatically queues independent private highlight
  and reference analyses.
  Existing PDFs can be queued in bounded batches of 25 from Library tools. A
  read-only progress summary reports missing, queued, running, ready, and failed
  counts across at most 500 artifacts, and the client polls only while work is
  active. Repeated requests reuse ready or in-flight fingerprint-qualified
  analyses while retrying missing or failed work.
  Standard PDF highlight annotations retain their bounded geometry and optional
  comment; flattened yellow page graphics are detected from a bounded managed-
  browser render and matched back to the PDF text layer. A flattened region
  must remain close to the height of the text band it intersects so yellow
  multi-line callouts inside paper figures are not treated as highlights. Candidates
  without recoverable text are ignored. The researcher reviews selection and
  may edit each private note before one explicit, atomic import. Detection never
  uploads page pixels, silently saves a candidate, shares research, or mutates a
  project. A scan reads at most 200 pages and returns at most 128 candidates.
  Queue messages contain identifiers and fingerprints rather than PDF bytes.
  Generated analyzer and PDF-worker text assets load through bundled Worker
  modules; Node-only filesystem URLs are evaluated lazily so deployed analysis
  never depends on `import.meta.url` as a filesystem base.
  The owner Library Durable Object stores fingerprint-qualified queued, running,
  ready, and failed analysis state so delivery and retries are idempotent. Its
  stable RPC facade delegates that bounded SQL lifecycle and persisted-result
  validation to an adjacent capability service without moving migrations,
  authorization, or multi-resource transactions out of the Durable Object. The
  managed browser runs on a synthetic non-opaque origin so PDF.js can load its
  same-origin module worker without a cross-origin wrapper or fake-worker
  fallback. The Browser Run session installs a catch-all route before
  navigation, fulfills only the exact synthetic analyzer document, generated
  PDF.js worker, and queued R2 PDF for that job, and aborts every other request.
  The reference kind scans the bounded PDF text for
  a conventional References, Bibliography, Works Cited, or Literature Cited
  heading. It returns at most 128 numbered or author-year entries with their
  bounded raw citation, source page, and best-effort title, authors, year, DOI,
  URL, and confidence. The reader presents those candidates in a dedicated
  PDF bibliography panel, opened independently from PDF annotations and the
  current paper's canonical reference-metadata overlay, with DOI/source links
  and an explicit rerun control
  after ready or failed analysis. One explicit bulk control accepts every
  pending candidate in a bounded fingerprint-qualified request, reuses exact or
  suggested Library matches, and commits all references and extracted citation
  assertions atomically. Previously skipped candidates remain skipped.
  Reference candidates do not silently create
  library records, citation assertions, or project state. A generic versioned
  artifact-analysis envelope allows later analysis kinds to reuse the same queue
  and lifecycle without weakening owner isolation. Pure annotation
  normalization, flattened-region detection, text matching, bibliography
  parsing, candidate deduplication, and
  confidence scoring consume normalized page, span, and bitmap inputs through
  the source-local PDF-analysis core. PDF.js loading, browser rendering, queue
  state, storage, authorization, polling, and UI remain adapter concerns. Each
  kind retains independent persisted state and validation. A bounded light-DOM
  component polls highlight status and owns
  empty, mixed-source, error,
  saved-highlight overlap filtering, review-selection, private-note, stable
  import transport, busy, explicit analysis retry, and completion presentation. It
  keeps routine status in a collapsed Detected highlights disclosure and
  expands it when candidates or a retryable failure need attention. It
  accepts explicit artifact, reference, and saved-highlight context, ignores
  stale asynchronous results after that identity changes, and emits only a
  typed completed-import outcome. The application coordinator retains
  canonical Library refresh and completion toast policy.
- A table-driven evaluation corpus passes syntactically valid PDF bytes through
  PDF.js text extraction before checking bibliography location, candidate count,
  and DOI recovery. It covers numbered, author-year, and absent-bibliography
  documents without storing third-party copyrighted fixtures.
- The private reader stays focused on the page: its idle annotation surface is
  a compact Select, Note, and Draw toolbar. One typed interaction
  owner keeps tool selection, note composition, saved-resource selection, note
  dragging, and drawing mutually exclusive. Changing tools or cancelling a
  pointer interaction clears its transient draft. Select retains native PDF
  text selection for copying, opens a contextual highlight save row after the
  selection settles, and also selects saved annotations for editing. Note
  places a page-anchored private note on blank page space and selects an
  existing note for editing or dragging when its saved pin is targeted; Draw
  captures Apple Pencil or mouse strokes with red as the default color and an
  adjustable 1–24 pixel width while touch remains available for pan and zoom.
  The Draw surface disables native browser gestures before pointer input begins
  so a zoomed iPad page cannot take over an Apple Pencil stroke. The reader
  handles one-finger panning and two-finger zooming explicitly on that surface.
  Once a Pencil or mouse stroke owns the surface, accompanying touch events are
  consumed without changing reader scroll until that stroke finishes or is
  cancelled.
  Holding the pointer still for 850 milliseconds after drawing a sufficiently
  large single-stroke line, circle or ellipse, rectangle, or triangle attempts
  local shape recognition. Endpoint jitter within six CSS pixels on the
  displayed page does not restart that hold; meaningful movement beyond the
  tolerance does. A confident match replaces the live rough stroke
  with fitted geometry while the pointer remains captured. Continued movement
  scales and rotates that shape around its opposite anchor; lifting saves the
  adjusted shape, while an uncertain, open, or undersized stroke remains
  freehand. Recognition runs in page-pixel coordinates, makes no network
  request, and persists the result through the existing normalized drawing
  contract rather than introducing editable shape records. The markup surface
  emits its own touch-versus-drawing and recognized-shape guidance as one typed
  status outcome for presentation by the inspector.
  Note placement is committed only after a stationary pointer gesture ends;
  movement that becomes a scroll or page swipe cancels the pending note.
  Notes and strokes use normalized page coordinates so they remain aligned when
  the page is resized. Saved annotations are collapsed by default.
  Open note cards clamp their horizontal position using their rendered width,
  keeping the text and full close target within the page's left and right edges
  at desktop, tablet, and phone widths. Short cards retain enough height for the
  close target; closing a card returns keyboard focus to its saved pin.
- Successful private drawing saves, drawing undo, note moves, and saved-markup
  deletion converge through one canonical Library refresh. The completion
  notice is shown after refresh, and refresh failure remains visible instead of
  leaving an unhandled completion request. Concurrent Library refreshes apply
  monotonically so a late older response cannot replace newer canonical state.
- The enclosing reference-Library component owns this same refresh-completion
  lifecycle for discovery, import, PDF intake, metadata, personal-field,
  citation-network, web-source, archive, and identification outcomes. It always
  settles local request state, uses the metadata-specific refresh when needed,
  and delegates only canonical Library loading and shared notice presentation.
- One bounded light-DOM component owns the private-highlight, page-note, and
  selected-markup composer values and visibility. Its private-highlight draft
  includes captured rectangles and an optional editing identity. Given the
  active artifact, reference, and current highlights, it owns highlight create
  and comment-update transport, stable encoded targets, overlap classification,
  duplicate-submit gating, pending and retryable failure state, and the typed
  completed-save outcome. Given a stable artifact, reference, page, normalized
  anchor, and optional editing identity, it also owns page-note create and body-
  update transport with the same pending and retry behavior. Given a selected
  markup's stable reference and markup identities, it owns drawing-style update
  and selected-markup delete transport, including duplicate-submit gating and
  retryable local failures. It emits typed cancel, completed-mutation, edit, and
  clear intents. The application coordinator retains canonical Library refresh,
  PDF draft and selection clearing, inspector policy, and toasts.
- The page-note and highlight-comment forms save with **Cmd+Enter** or
  **Ctrl+Enter** when creating or editing an annotation. The shortcut submits
  through the existing form and save button so native validation and save
  behavior stay identical to a click. Plain Enter remains a newline; keyboard
  composition, disabled controls, and an in-flight save cannot trigger another
  submission. Save controls expose the shortcut in their accessible metadata
  and tooltip.
- A companion light-DOM toolbar component owns active-tool presentation,
  drawing color and width, undo and export availability, annotation count, and
  inspector-expanded state. From the active page drawings, it derives the
  newest stable undo target, including a server-confirmed drawing whose refresh
  is still pending, and owns its deletion, pending suppression, retryable local
  failure state, and typed identity-bearing completion outcome. The coordinator
  hides that deleted identity from stale in-flight projections until canonical
  absence is observed. The toolbar also emits typed tool and inspector intents.
  Given a stable artifact identity and
  filename, it owns original-PDF download independently of annotation state as
  well as annotated-PDF download and installed-app file sharing, including
  cancellation and download fallback, and emits typed status outcomes. The
  application coordinator retains canonical refresh, inspector policy, and
  toast presentation.
- A bounded light-DOM inspector component composes the annotation forms,
  imported-highlight review, saved annotation list, and project-use block. It
  owns shell visibility, active-artifact identity, status presentation,
  expanded state, annotation-details opening, and a typed close intent. Given
  one canonical artifact, project, reference, and Library snapshot, it derives
  and projects each child component's context and resets child presentation
  state when the active artifact changes. The application coordinator retains
  local PDF viewer draft/tool/selection presentation through the composed
  context-resource presenter. The application coordinator retains navigation,
  persistence, close policy, canonical refreshes, history, and notifications.
- A bounded light-DOM markup layer owns saved and draft drawing SVG, note pins,
  tool and saved-resource selection state, note composition, open note cards,
  page-local saved-drawing and note projection from canonical artifact and
  markup inputs, live draft geometry updates, pointer capture, note movement,
  drawing and shape-recognition gestures, note-card dismissal, and focus restoration. It
  binds its host pointer-down, move, up, and cancellation events, routes them
  through that local gesture state, restores canonical note geometry after a
  cancelled drag, and emits typed selection, stationary-note, touch-warning,
  and completed-mutation outcomes. It
  persists a completed note move from the saved note's stable identities,
  suppresses overlapping move gestures, restores canonical geometry after a
  retryable failure, and emits a typed completed-move outcome. Given the active
  artifact and reference identities, it also persists a completed normalized
  drawing with the style captured at pointer release. After pointer release, a
  valid completed stroke remains painted with that geometry and style while
  creation is pending, across retryable failure and retry, and after success
  until a matching canonical page projection replaces it without removal or
  duplication. Before transport, the layer emits that normalized preview with
  a per-stroke provisional identity; the presenter projects the same identity
  into existing and newly created page surfaces. That UUID is the drawing-
  creation mutation identity and becomes the accepted drawing's server
  identity. A failed drawing remains available for explicit retry or discard, a
  pending save suppresses a new stroke in its owner, and a pending or
  unidentified projection suppresses Undo of an older drawing on that artifact
  and page. The client reuses the UUID only while creation remains unresolved;
  an equivalent retry against the unchanged live result returns the same
  canonical drawing instead of inserting duplicate ink. Canonical adoption is
  one-to-one: one server drawing may replace at most one provisional stroke.
  Library refreshes apply monotonically so a late older response cannot replace
  a newer snapshot. A failed refresh retains the painted bridge; the
  corresponding successful authoritative refresh atomically adopts it when
  present or retires only that provisional identity when absent, so concurrent
  saves remain independent and deletion cannot resurrect optimistic ink. Flow
  layouts retain a visited page's markup layer through distant PDF content
  release and same-document view rebuilds so pending completion and failed-
  drawing retry state survive. The annotation forms own page-note composition
  persistence; the
  application coordinator retains canonical refreshes, inspector policy, and
  notifications.
- A bounded light-DOM annotation list owns the private reader's saved highlight
  and markup cards, empty state, comments, share and citation availability, and
  typed navigation, edit, and cite intents. It owns research-share and revoke
  transport, canonical workspace-response validation, and completed mutation
  outcomes. A saved markup card owns its stable encoded delete request, a list-
  wide duplicate-request lock, retryable card-local failure state, and a typed
  deletion outcome. The application coordinator retains PDF navigation,
  history and load effects, while the composed context-resource presenter owns
  saved-highlight artifact lookup and post-open inspector status. The
  coordinator also retains project citation, snapshot application, canonical
  refreshes, and notifications.
- Saved text-highlight comments and page-note bodies expose an explicit edit
  action. Editing preserves the annotation id, page, geometry, and creation
  time while advancing its update time; it never changes the immutable PDF.
- Saved private highlight rectangles repaint over the matching page. Existing
  quote-only highlights remain valid but cannot recover geometry. Note pins can
  be dragged to a new normalized anchor; drawing undo deletes the newest stroke
  on the active page by creation time and stable id.
- At tablet widths, page navigation and annotation tools share one left rail so
  the page retains vertical and horizontal space. Short landscape viewports use
  two columns without shrinking touch targets; taller viewports use one. A
  frequency-based hierarchy keeps page stepping, search, Select, Note, Draw,
  and the annotation overview persistent. Contents, scrolling and page-display
  controls move behind a labelled View menu; reference inspection and PDF file
  actions move behind a separate labelled action menu. Menu items keep visible
  text while persistent rail controls keep accessible names and tooltips. The
  View menu stays open when stepping zoom in or out. A horizontal swipe begun
  on the fitted page or its surround changes page, except when it begins on an
  interactive PDF link or saved annotation. A
  two-finger gesture zooms the PDF rather than the application, anchored at the
  pinch midpoint. Trackpad zoom is anchored at the pointer in single-page,
  continuous, and spread layouts, including when Select is active. In flowing
  layouts, the reader keeps the point on the PDF page at the same vertical
  position as the new page sizes take effect. Visible pages keep their last
  painted pixels and marks at the new scale until the replacement canvas and
  text layer are ready. Returning to fit width after a gesture restores the
  page size for the reader's current width. Live ink updates one draft path
  between saves.
- The active PDF page exposes standard PDF link annotations. Internal
  destinations stay in the reader and restore the destination page and
  position; external URLs open in a protected new tab.
- **Download original PDF** saves the immutable owner-private artifact whether
  or not it has annotations. Once the PDF has a saved text highlight, page note,
  or drawing, **Export annotated** saves a derived PDF without changing the
  stored source. Installed iPad web apps share a real PDF file through the
  native sheet so **Save to Files** is available; ordinary browser sessions
  fetch the private PDF with the active same-origin session and save it through
  a temporary local object URL, so the browser download manager never has to
  re-request an authenticated artifact URL.
  Freehand strokes are flattened at their normalized page coordinates. Page
  notes become interactive sticky-note annotations with popup contents; text
  highlights with geometry become one standard multi-quad PDF highlight
  annotation per saved highlight, preserving continuous line backgrounds and
  one interactive comment target. Legacy quote-only highlights become
  page-level comments.
- **More PDF actions → Export anonymous review** downloads `anonymous-review.pdf`
  through the authenticated owner-only
  `GET /api/library/pdfs/{artifactId}/anonymous-review` route. It works without
  Kirjolab annotations so reviews already embedded by Preview or another PDF
  editor can be anonymized. Export reads all saved artifact-specific annotations
  through the same bounded source as sharing; overflow fails with `413` instead
  of silently omitting feedback. Both derived export modes use this source.
  All annotation authors become **Reviewer**; annotation identifiers, dates,
  subjects, rich-text author payloads, and private editor extensions are removed.
  Plain comment text, geometry, appearances, and reply relationships remain
  editable PDF annotations. Rich-text comments without a plain-text equivalent
  fail explicitly rather than losing text. Existing freehand export follows the
  flattened-stroke behavior above.
  Ordinary document information, trailer identifiers, XMP metadata (including
  page/resource metadata), and private application data are removed. The PDF is
  fully rewritten with only reachable objects, then the actual output bytes are
  reopened and checked before download. No incremental history or unreachable
  objects are retained. The source and saved private annotations remain intact.
  The action explains that visible text is preserved and should be reviewed
  before sharing: it does not redact identities typed into comments or pages.
  See [ADR-251](../../docs/adrs/implemented/ADR-251-rewrite-anonymous-pdf-reviews.yaml).
- **More PDF actions → Share annotated copy** opens an owner-only dialog.
  **Create share link** captures the selected PDF with all currently saved
  highlights, comments, page notes, and drawings. The dialog explains that
  anyone with the link can read or download this fixed copy without an account
  and that later annotations require a new link. A PDF without saved
  annotations may also be shared. Existing links retain their creation time
  and expose **Copy link**, open, and revoke actions after the dialog is
  reopened. The dialog owns loading, validation, pending operations, stale
  response rejection, and retryable errors; creating or revoking a share does
  not mutate the source artifact or private annotations. See the lifecycle in
  [Private Research Sharing](../private-research-sharing/spec.md) and storage
  rationale in
  [ADR-249](../../docs/adrs/implemented/ADR-249-share-immutable-annotated-pdf-copies.yaml).
- The private reader exposes a staged current-project handoff without changing
  those defaults: first add the bibliographic record, then explicitly review
  artifact rights, then explicitly share or revoke the PDF snapshot. Each saved
  highlight retains a separate share or revoke action.
- A bounded light-DOM project-use block owns unidentified, unlinked, and linked
  PDF presentation, capability-boundary copy, citation preview, project-link
  transport, contributor source selection with an all-PDF warning, source-link
  and revocation transport, canonical workspace-response validation, active
  bibliographic record and project-link projection, and typed completed
  mutation outcomes.
  The workspace coordinator supplies canonical snapshots and retains snapshot
  application, project-PDF refreshes, and notification policy.
- The composed Library workspace owns archive-aware canonical Library loading,
  response validation, and the single browser Library snapshot projection used
  by its filters, list, network, PDF queue, and coordinator consumers. It also
  completes metadata changes by refreshing that canonical Library itself before
  requesting one bound project refresh.
  owns general Library entry sequencing across context activation, optional
  standalone history entry, and canonical refresh. Standalone startup binds
  browser history, projects the Context-only shell and private connection state
  through typed capabilities, opens the Library, and restores the current
  route. It restores standalone
  Library routes through owned reference focus and artifact lookup, owns
  current-location parsing, root, addressed-reference, private-PDF, and active-
  page history mutation, and its browser-history restoration subscription with
  lifecycle teardown, and owns archive-aware source recovery, focus, and
  missing-reference feedback for direct entry navigation and duplicate-PDF
  upload reveals. The
  project publication list delegates its manage intent directly to this
  workspace's available-reference workflow. The private-PDF inspector delegates
  project reference and research mutation snapshots directly to this
  workspace's apply-project-notice lifecycle. Neither path requires an
  application-level callback adapter. The
  latter enables archived visibility, refreshes canonically, reuses owned
  filter/list focus, and reports a missing source locally. The context-resource
  presenter's route binding is the single Library snapshot, refresh, citation-
  insertion, and notice authority used by both resource navigation and private-
  PDF workflows; its narrower private-PDF mutation binding carries no duplicate
  canonical sources. Reference, research-share, and private-PDF project
  mutations use one Library-workspace apply-project-notice lifecycle. A bound
  project refresh loads the Library and linked PDFs, reconciles context
  authorization, presents project and context consumers after settlement, and
  replaces the canonical route. Library mutations delegate canonical project
  snapshot acceptance to the project-file owner; the coordinator retains viewer
  effects, context transitions, and notification presentation.
- A project publication context resolves every authorized paper representation
  for the stable reference identity. The owner sees attached private-library
  PDFs without converting them into project resources; active artifact shares
  appear to project members as read-only shared PDFs; legacy project-local PDFs
  remain explicitly connectable and disconnectable. Its bounded presentation
  owner derives this ordered paper list and available project-PDF choices from
  coordinator-supplied canonical inputs, preferring a local private artifact
  over its duplicate shared-reference projection. Labels distinguish these
  scopes, and the context-resource presenter dispatches each typed paper choice
  through its matching canonical PDF route. Opening a private PDF never shares
  it implicitly.
- In a project, each saved private text highlight exposes **Cite in manuscript**.
  The private-PDF presenter checks citation readiness, chooses a collision-safe
  alias, and links only the bibliographic snapshot when the source is not yet in
  the project. The workspace coordinator accepts the resulting canonical
  snapshot and inserts the project citation alias at the remembered manuscript
  caret with the highlight page as its locator. The action does not share the
  private highlight or PDF artifact.

### API Contracts

- `GET /api/library` returns the authenticated owner's private active library;
  `?archived=include` also returns archived records.
- `POST /api/library/import` validates bounded BibTeX before crossing the
  library Durable Object boundary, then imports it with per-field provenance.
- `POST /api/library/pdfs` stores a private PDF under an owner-scoped R2 key and
  atomically creates its editable library draft. The legacy identify route
  remains available for artifacts created before this flow.
- `POST /api/library/references/{id}/pdfs` uses the same bounded upload ingestion
  to attach a private PDF directly to an existing owner reference, without
  creating a draft. The failed open-PDF download dialog offers this manual
  recovery action. Repeats on that reference reuse the artifact; PDFs already
  attached to another reference remain a conflict.
- `PUT /api/library/pdfs/{id}/rights` records private, unknown, or shareable
  artifact rights.
- `GET /api/library/pdfs/{id}` streams an artifact only when it occurs in the
  authenticated owner's library snapshot, with inline, private, non-cacheable
  response headers. It forwards HTTP byte ranges and object preconditions to R2
  so private readers can request bounded slices and validate the current ETag.
- `GET /api/library/pdfs/{id}/annotated` applies only that artifact's private
  annotations and returns an attachment with private, non-cacheable headers.
  It uses the same authenticated-owner lookup as the original PDF stream, reads
  at most the existing 25 MB source limit, and never persists the derived copy.
- Before annotated export or share creation, resolve objects from the final
  cross-reference table or stream and its revision chain. Current generations
  and free entries override older definitions; hybrid streams override their
  companion table. Preserve active compressed objects while excluding obsolete
  object streams from the editing input. Bound parsing and decoded structure
  data, and reject unsupported or malformed structure before publishing bytes
  under [ADR-250](../../docs/adrs/implemented/ADR-250-resolve-current-pdf-objects-before-editing.yaml).
- `GET /api/library/pdfs/{id}/shares` lists active annotated-copy links for the
  authenticated owner, including recoverable URLs. `POST` creates one immutable
  sharing copy, with at most 20 active copies per artifact and the same 25 MB
  source limit. Its artifact-specific annotation query fails with `413` above
  10,000 combined highlights/markups or the 4 MiB serialized-input bound,
  rather than copying a truncated Library navigation snapshot.
  `DELETE /api/library/pdfs/{id}/shares/{shareId}` revokes one
  owner-matching link. These delivery records and generated copies are excluded
  from portable Library/project exports and owner-backup projections. Public
  reads use only the separate `/share/pdf/{token}` capability contract, never
  the private Library API or manuscript sharing authority.
- Revocation and permanent source deletion remove share tokens before R2
  cleanup. Retained cleanup digests permit retries even after the source
  artifact is deleted. Permanent reference deletion and later authenticated
  PDF-share API operations each attempt a batch of at most 100 pending copies;
  a failed storage deletion remains pending and cannot reactivate access.
- Reference tag, note, highlight, reading, archive, deletion-impact, and
  confirmed deletion routes mutate only the authenticated owner's library.
- Highlight creation accepts at most 512 normalized rectangles. Missing or
  malformed geometry fails closed; migrated legacy rows contain an empty list.
- `POST /api/library/references/{referenceId}/highlight-imports` atomically
  creates 1–128 reviewed owner-private highlights for one identified artifact.
  Each candidate uses the ordinary bounded page, quote, comment, and normalized
  rectangle validation.
- `PATCH /api/library/references/{referenceId}/highlights/{highlightId}` updates
  only the bounded private comment for an owner-matching highlight.
- `POST /api/library/references/{referenceId}/pdf-markups` creates an
  owner-private note or drawing for an identified artifact. Notes are limited
  to 8,000 characters; colors use six-digit hex; widths are 1–24; drawings
  contain 2–2,048 normalized points. Drawing requests require a stable client
  UUID in `mutationId`, and an accepted response uses that value as its `id`.
  During an unresolved creation attempt, repeating the same request against its
  unchanged live result returns the same canonical drawing; reusing that
  identity for another target, geometry, or style fails with `409`. A successful
  `201` response returns the complete canonical note or drawing, including its
  stable markup identity and timestamps. `DELETE` of a markup requires the same
  reference ownership boundary. It returns `200` with the deleted markup, or
  JSON `null` when the identity is already absent or belongs to another
  reference; those cases are intentionally indistinguishable. PDF markups are
  not project-share resources.
- `PATCH /api/library/references/{referenceId}/pdf-markups/{markupId}` moves an
  owner-private note to a validated normalized anchor and may replace its
  bounded body. It cannot turn a drawing into a note or mutate a resource owned
  by another reference.
- Drawing, note, highlight, imported-highlight, style, position, and reading-
  state mutation payloads pass bounded Valibot structure validation before
  owner-library orchestration. Imported-highlight candidate semantics and
  Durable Object domain bounds remain explicit.
- The private PDF drawing tool keeps color, line width, and undo controls in a
  compact vertical group within the annotation rail. Activating drawing must
  not open a horizontal overlay across the document or widen the page.
- Web-source capture, snapshot inspection, inert content download, and neutral
  snapshot comparison routes remain within the same owner-private API.
- Citation assertion, review, bounded network, and explicit Crossref reference
  or Semantic Scholar forward-citation expansion routes remain within the same
  owner-private API. A project id only filters the projection; it does not grant
  library access.
- Reconciliation report and merge routes remain owner-private and
  non-cacheable. Merge commands contain only stable identities and the two
  reviewed `updatedAt` values; the server never trusts candidate metadata from
  the browser.
- Metadata refinement preview and acceptance routes are owner-private and
  non-cacheable. A one-to-four-provider batch must describe one normalized DOI,
  assign every field once, and fail without mutation on invalid, stale, mixed,
  unavailable, or duplicate-DOI input. Legacy Crossref enrichment remains
  compatible. Reviewed PDF fields, artifact ids, provider and fingerprint
  envelopes, and selected-field bounds pass composable Valibot validation;
  normalized-DOI, unique-provider, disjoint-field, freshness, and duplicate
  rules remain explicit orchestration policy.
- `POST /api/workspaces/{id}/references` links a source snapshot and local
  alias. Patch renames the alias; sync refreshes metadata; delete unlinks only
  after its citations are removed.
- When PDF metadata changes its generated key, each registered project rewrites
  that alias only if it still exactly matches the previous generated key and
  the replacement is locally available. The rewrite and bibliography update
  share one project revision; custom and colliding aliases remain stable.
- Workspace reads refresh changed linked metadata from the project owner's
  private library while exposing only the linked bibliographic record.

### Privacy and Security

- A shared reference library is owner-private. Workspace membership does not
  grant library browsing, PDF, note, tag, highlight, or reading-state access.
- Project snapshots contain no private abstract, note, tag, reading history, or
  artifact unless the owner performs the separate explicit sharing action.
- Library API responses are non-cacheable and all mutations retain the normal
  verified-identity and same-origin boundaries.
- R2 object keys are owner-scoped; direct artifact access resolves only through
  an authorized private-library or active project-share route.

### Anti-Patterns

- Do not make citation keys, DOI values, titles, or filenames stable source
  identities.
- Do not mutate imported or non-PDF finalized keys. PDF-origin generated keys
  may refine because the UUID, not the author-facing key, is the relational
  identity.
- Do not copy the full private record into a project when it is merely cited.
- Do not keep an editable project bibliography as a second authority.
- Do not expose the derived project bibliography in ordinary editor rails, a
  primary editor, a Library tab, or a modal surface.
- Do not silently identify a PDF from uncertain or incomplete metadata.
- Do not delete a library source because one project unlinks it.
- Do not flatten provider, extraction, model, or manual citation evidence into
  one trusted boolean edge.
- Do not cover authoring with a modal for the primary library workflow or
  duplicate its permanent tab with generic header and rail launchers.
- Do not combine project reference linkage, an artifact-rights declaration,
  PDF sharing, or highlight sharing into one ambiguous action.
- Do not require project PDF or highlight sharing merely to cite the identified
  source and page represented by a private highlight.
- Do not create a temporary or hidden project to host standalone library work.

### Validation

To replay the four cases used in the [original citation-key experiment](https://github.com/bebraw/kirjolab/blob/8e11e6121eccb67082cf4e3f66b3a3556bd860ae/specs/reference-library/adr-pilot/README.md), run the focused tests from the repository root.

```sh
npm run test:workers -- src/durable-objects/reference-library.workers.test.ts src/durable-objects/document-room.workers.test.ts -t 'keeps PDF-origin keys refinable after project linking|derives project aliases and bibliography from shared reference snapshots'
npm test -- src/api/reference-library.test.ts -t 'propagates a refined generated key to matching project aliases|previews Crossref metadata without mutation and applies only a reviewed fingerprint'
```

- Adapter tests prove Browser Run routing fulfills only the exact analyzer
  document, queued PDF, and generated PDF.js worker and aborts every other URL.
- Pure tests cover type requirements, per-field provenance, DOI normalization,
  duplicate identity, portable snapshots, and bounded provider preview shapes.
- Real-`workerd` tests cover stable upsert, private state, PDF identification,
  project dependency impact, archive, tombstone deletion, project aliases,
  derived bibliography, cited-only filtering, alias rewrites, and selective
  provider-specific provenance. They also cover strong duplicate detection and
  atomic reparenting of private research and citation assertions.
- Key tests cover surname/year generation, sparse fallbacks, topical and numeric
  collision suffixes, linked PDF refinement, generated-alias rewrites, and
  preservation of custom aliases.
- Browser coverage opens a private artifact, saves and revisits a private
  page-and-quote highlight, restores reading state, keeps project evidence
  controls unavailable, and proves that capture does not mutate the workspace
  snapshot. It also extends an overlapping highlight and edits saved highlight
  and page-note text without replacing their identities, including selecting
  and editing the saved note without leaving Note mode. It projects a saved page
  note and drawing into continuous mode, keeps that display mode while Note or
  Draw is selected, pans the Draw surface by touch, applies a changed drawing
  style immediately, saves a new drawing only on its owning second page, and
  places a new note draft against that flowing page.
  Viewer tests prove that disabling text selection neither changes nor rewrites
  the active continuous or spread preference, and that both flowing layouts
  retain Draw-surface one-finger pan and two-finger zoom. A pointer activates
  its owning spread page. When PDF.js releases distant page content, pending
  annotation outcomes remain routable and newly rendered pages recover their
  canonical and pending markup. Markup-layer and
  presenter tests defer drawing creation and canonical refresh to prove a
  finished stroke remains painted exactly once through pending, retryable,
  confirmed, display-change, canonical-adoption, refresh-failure, and
  per-stroke authoritative-retirement states, and that Retry/Discard follows a
  failed stroke into current and future sibling layouts without changing its
  mutation identity. They also prove Undo remains scoped to the active artifact
  and page and cannot target an older drawing while the new stroke lacks a
  stable identity, bounded pointer jitter cannot starve held-shape recognition,
  and Note mode selects a saved note instead of placing another one over it.
  Workspace tests prove a late older Library
  response cannot replace a newer applied snapshot. Real-
  `workerd` and API tests prove equivalent drawing-creation retries against the
  unchanged live result return one canonical row, conflicting mutation-identity
  reuse fails closed, and repeated markup deletion converges. Pure tests prove
  fragmented DOM rectangles become visual
  lines and exported multi-line highlights remain one multi-quad annotation.
  Browser coverage activates the native title-and-metadata summary to open an
  attached PDF directly from a collapsed library row and verifies that a
  reference without an artifact keeps that summary noninteractive.
- Pure tests cover yellow-region recovery, text reconstruction, candidate
  bounds, and bulk-import validation. Real-`workerd` coverage proves reviewed
  candidates commit atomically. Browser coverage detects a flattened yellow
  highlight, presents its quote for review, imports it privately, and leaves
  project state untouched.
- PDF-reference extraction prefers PDF content-stream line endings so
  multi-column bibliographies retain reading order, then falls back to bounded
  positional row reconstruction when that representation yields no usable
  bibliography.
- Browser coverage proves bounded batch progress, partial success, and retry
  without resubmitting successful PDFs.
- Browser coverage advances the reader's project-use states explicitly and
  proves PDF and highlight sharing can be revoked independently.
- Browser coverage proves a project-linked bibliographic reference exposes its
  attached private-library PDF in publication context even when the project has
  no project-local PDF or artifact share.
- PDF-reference review routes expose only the current fingerprint-qualified
  analysis and persist owner-attributed accept/reject dispositions. Acceptance
  reuses exact DOI identity or creates one reference with `pdf-reference`
  field provenance and one PDF-backed extracted citation assertion in the same
  owner-library transaction; rejection creates neither resource. A unique
  batch of at most 128 pending candidates applies the same validation to every
  item in one transaction so a failure leaves the whole batch unchanged.
- Shell and browser coverage prove `/library` starts from the owner-library API
  alone and retains PDF import, annotation, and annotated-export controls.
- Browser-title coverage distinguishes two open articles, metadata refreshes,
  filename fallback, and returning to the Library. Project reference viewing
  retains its surrounding writing-workspace title.
- Browser and form tests exercise Cmd/Ctrl+Enter through the existing note and
  highlight save flow, including create/edit, ordinary multiline entry,
  validation, composition, disabled controls, and pending-save suppression.
- Sharing tests cover explicit creation, later retrieval/copying of existing
  links, independent revocation, stale dialog requests, and retryable failures.
  API and real-`workerd` tests prove owner isolation, the atomic active-copy
  bound, immutable bytes after later annotation edits, no-sign-in page/PDF
  access, download and range/HEAD behavior, and rejection after revocation or
  permanent source deletion. Source tests prove artifact-scoped completeness
  and explicit count/size overflow rejection. Cleanup tests cover retained
  retry state after storage failure and byte deletion after source removal.
- Annotated-export regressions use synthetic multi-page PDFs with current and
  obsolete page/font definitions, incremental revisions, ordinary tables,
  cross-reference streams, hybrid references, and active compressed objects.
  PDF.js independently checks every exported page's text and font and a note on
  the final page. Real Workers range tests assert numeric `Content-Range`
  headers and exact slices for bounded, open-ended, and suffix requests.

## Current Milestone

- Implemented: owner-scoped library, provenance, BibTeX migration/import,
  lifecycle-aware memorable reference keys, direct PDF drafts, private PDFs and
  browser-coordinated batch PDF intake, legacy identification,
  notes/tags/highlights/reading state, archive
  and tombstone deletion, project aliases/snapshots, derived cited-only BibTeX,
  versioned web captures, provenance-bearing citation assertions and network,
  reviewed multi-provider metadata enrichment, explicit private PDF highlights in Context,
  and a permanent owner-private Library context tab.
- Implemented: standalone annotated PDF snapshot links with owner retrieval
  and revocation, and Cmd/Ctrl+Enter for page-note and highlight-comment saves.
- Superseded: workspace BibTeX authority and workspace-scoped publication
  projection described by ADR-044, ADR-051, and ADR-055.
