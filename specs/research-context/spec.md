# Feature: Research Context Pane

## Blueprint

### Context

Kirjolab should let a researcher keep the current writing target visible while
checking the rendered manuscript or reading its supporting sources. The right
side of the workspace is therefore a research-context surface, not a preview
component with an unrelated PDF workflow elsewhere.

The feature implements the interface boundary chosen in ADR-053 and extended by
ADR-055, ADR-056, ADR-071, ADR-073, and ADR-081. It hosts semantic preview, the
owner-private reference library, Outline & hints, the selected-passage Writing assistant,
publication/PDF research resources, and grounded-revision review without
changing their canonical data, selector, authorization, or rendering contracts.

### Architecture

- The desktop workspace has two primary document surfaces: an authoring editor
  on the left and a tabbed research-context pane on the right. A compact
  resource-navigation rail may remain ancillary to those surfaces.
- The ancillary rail separates project files from research. Files is the
  initial mode; Research presents bounded collapsible project collections
  rather than duplicating the permanent private Library destination.
- The context tab model uses a discriminated target keyed by stable identity:
  the singleton manuscript Preview, singleton Outline & hints, singleton Chapter
  notes, singleton owner Library, singleton Writing assistant, a publication UUID, a workspace PDF UUID, a private library PDF
  UUID, or a model-candidate UUID. One target can have at most one open tab.
- Preview is the initial permanent tab, followed by Outline & hints, Chapter
  notes when available, Library, and Writing assistant. None can be closed or
  replaced, and each retains its own scroll position when another context
  becomes active.
- Outline & hints uses the `outline` route key and the existing Context panel
  lifecycle. It shows the composed manuscript tree, current-passage local cues,
  and optional transient paragraph interpretation. Selecting another tab
  suspends its model requests; selecting the guide never enables AI by itself.
  It is absent from standalone Library navigation. The existing left Guide
  retains research questions, diary, and reviewer-response workflows. Preview
  and the outline share Context and are not displayed simultaneously. See
  [manuscript map](../manuscript-map/spec.md) and
  [ADR-246](../../docs/adrs/implemented/ADR-246-place-live-outline-and-hints-in-context.yaml).
- In standalone Library mode, the permanent Library tab remains the active
  logical destination, but its visual label is omitted because primary
  navigation already identifies Library. Open private-resource tabs and resource
  actions share the global header. Private PDF help and page controls are omitted
  from context action strips in both standalone and workspace modes because
  annotation feedback is contextual and the persistent
  left rail is the sole page-navigation control. Project PDFs without that rail
  retain the context-strip page controls. Project sharing is absent in standalone
  mode because no project is active. The context panel begins directly below that
  single row. Workspace mode retains its pane-local context strip and an explicitly
  labelled Share project action because those tabs remain inside an active project.
- On phone-sized viewports, workspace navigation uses two compact header rows
  so project and account actions remain distinct and reachable. Standalone
  Library keeps identity controls in the first row and gives its horizontally
  scrollable context tabs a dedicated second row without page overflow.
- The shared context action strip exposes a labelled control that hides or
  restores global navigation across every workspace context tab and standalone
  Library. The choice is browser-local. Workspace contexts retain their strip as
  the restore affordance; standalone Library hides the complete global and
  context-tab header, then exposes a restore control in the Library action row
  or private PDF control rail. The active surface expands to use the released
  viewport height. Restoration controls occupy normal layout space and remain
  separate from the annotation inspector. Phone layouts retain the inspector's
  bottom-sheet placement.
- Connection-settings shortcuts in Outline & hints and Writing assistant
  restore hidden global navigation before opening shared Preferences and
  focusing its connection control. Restoring it clears the browser-local
  hidden-navigation preference without changing the active context tab.
- Closing the active private-resource tab in standalone Library mode activates
  the permanent Library destination and replaces the document route with
  `/library`. Workspace resource tabs retain the shared previous-neighbor
  fallback behavior.
- Writing assistant contains the selected-passage instruction, explicit model
  connection settings, request status, and draft inventory. Activating its tab
  never starts a model request; a generated candidate opens its resource-keyed
  review tab without removing the assistant destination.
- Publication and PDF tabs remain open in stable order until explicitly closed.
  Opening later resources never replaces an earlier tab.
- Publication context lists already connected papers before any attachment
  control. The project-PDF picker is hidden when no unattached project PDF
  exists; when available, it is labelled as adding a paper from the project so
  it cannot be mistaken for the reference's existing library attachment.
- Candidate tabs follow the same close, dedupe, retention, and local-scroll
  rules. Their review renders immutable original/replacement text and evidence
  snapshots, with navigation to current evidence resources when available.
  Rejecting returns to Writing assistant for rapid redrafting; applying keeps
  the accepted review visible.
- Each PDF tab retains its page, within-page scroll, and focused annotation.
  Reopening or focusing an existing PDF target restores that local reading
  context rather than loading a duplicate tab. The context owner prepares the
  canonical project, private-Library, or linked-reference PDF target, updates
  route state with the requested page or focused annotation, and then loads the
  active viewer; concrete browser URL mutation remains outside the component.
- Library-backed PDFs use distinct `library-pdf:` identities and retain local
  page and scroll state. Owners read their own artifacts in private-highlight
  mode; other authenticated project members read linked-reference artifacts in
  read-only mode. Project annotation controls are unavailable in both modes. An
  owner selection remains ephemeral until explicitly saved to the library.
- Private library PDF page navigation and annotation modes share a persistent
  left icon rail. Page stepping, search, annotation modes, and the annotation
  overview remain immediately available. Lower-frequency display controls and
  document actions live in labelled View and PDF-action menus; drawing style
  remains contextual to the active Draw mode. Those menus remain fully usable
  within the PDF reader body in focused and split layouts. Annotation editors, overview, and
  project sharing appear in a transient inspector only when requested or
  required. Page-anchored note pins and freehand strokes persist in the owner
  library using normalized page coordinates and rerender on page change.
- The bounded private-PDF inspector owns its visibility, active-artifact
  identity, status, expanded presentation, annotation-details opening, and
  nested annotation component composition. It routes nested project reference
  and research mutation completion through one typed binding. Closing emits an
  intent so the workspace coordinator can apply draft-cancellation and focus
  policy.
- On short tablet and desktop viewports, the private PDF rail uses two columns
  for its unchanged touch-sized controls so no tool extends beyond the reader.
  Taller viewports retain the narrower single-column rail.
- Touch swipes across the fitted page or its surround and unzoomed,
  horizontally dominant Mac trackpad gestures change one page at a time.
  Interactive PDF links and saved annotations retain their own gestures.
  At fitted zoom, the reader reserves horizontal touchscreen motion for page
  turns while leaving vertical document scrolling native; zoomed pages restore
  two-axis native panning.
  Two-finger pinch gestures scale only the PDF around their midpoint, and
  trackpad zoom follows the pointer. The fitted page uses the reader's actual
  content width without exposing a redundant horizontal scrollbar; zoomed
  pages retain native panning, and pen input updates the active path without
  rebuilding saved markup.
- PDF zoom uses the viewer component's origin-aware scaling and delayed
  redraw. The previous painted frame remains visible during the gesture,
  and page-local evidence overlays stay aligned when the new scale settles.
- The active page exposes standard PDF links: internal destinations navigate
  inside the reader and external URLs open in a protected new tab.
- The same compact row exposes annotated export only after a private annotation
  exists. Export saves an owner-authorized derived copy and does not change the
  context tab, source artifact, project state, or research-share state.
  Installed iPad web apps use the native file-sharing sheet so the copy can be
  saved to Files; browser sessions download it normally.
- A private PDF context exposes whether its reference is linked. Once linked,
  it states that signed-in project members can read the PDF and that public
  links cannot. Highlight sharing and revocation remain separate explicit
  commands derived from authorized snapshots.
- The semantic preview and `PdfEvidenceViewer` remain independent views behind
  one context-pane controller. Switching tabs must not recreate a resource
  identity or mutate the manuscript, PDF, or annotation records.
- `PdfEvidenceViewer` owns loading, rendering, selection, mode, and failure
  status presentation plus text-selection pointer routing. The context-pane
  controller may report an active-load failure or selected annotation tool
  through the viewer API but does not mutate the viewer's internal DOM.
- Active target, tab order, open/closed state, permanent-tab scroll,
  PDF page, PDF scroll, and focused annotation are local browser state.
  Opening a page or annotation link takes precedence over the tab's old
  scroll offset. Returning to an existing tab restores its captured offset.
  They must not be written to Yjs, the workspace snapshot, Durable Object
  SQLite, or collaboration control messages.
- Stable, reconstructible workspace selections are reflected in bounded query
  parameters: active non-entry file, rail, authoring mode, narrow surface,
  desktop layout, active context target, and the active PDF page or focused
  annotation. Refresh and copied workspace URLs restore those selections only
  after their ids are reconciled against the authorized snapshots. Context
  restoration begins from Preview, restores fixed destinations or an authorized
  resource through the context owner, and returns to Preview with a visible
  notice if loading the requested context fails.
- Context-target changes push browser history. Incidental view changes and PDF
  page turns replace the current history entry so Back follows meaningful
  research navigation rather than replaying every local adjustment. Unknown
  query parameters remain untouched.
- Draft text, form contents, open inactive tabs, scroll offsets, pane
  widths, selections, and dialog state do not enter the URL. They remain
  ephemeral or use their existing browser-local storage contract.
- On desktop, a pointer- and keyboard-operable separator resizes Authoring and
  Context while preserving readable minimum widths. The local authoring width
  is remembered per workspace and context kind. Preview, Library, and Writing
  assistant share one stable proportion, while a wide PDF reading layout does
  not force that proportion onto the permanent tabs. Entering PDF-only layout
  preserves an active PDF; otherwise the context owner opens the first
  authorized project PDF, then the first private Library PDF, or reports that a
  PDF must be added or opened.
- On desktop, a second pointer- and keyboard-operable separator resizes the
  project rail between bounded 13rem and 24rem widths. The browser remembers
  that cross-project preference locally, `Home` restores the 17rem default,
  and the effective maximum contracts when necessary to preserve the readable
  Authoring and Context minimum widths. Compact layouts retain their stacked
  rail without a resize affordance.
- The desktop project rail can collapse independently of its preferred width.
  Collapsing it reveals a labelled restoration control in the editor toolbar,
  persists locally across projects, and does not affect compact layouts.
- In workspace mode, a tablet-landscape and desktop view control switches among
  Split, Editor + navigation, Context only, and PDF only. It appears at the same
  breakpoint where tablet Split begins omitting the project rail, so navigation
  remains reachable without forcing an undersized three-pane layout. The
  standalone Library does not expose this project-layout control because its
  reader already owns the full content area. A bounded light-DOM component owns
  option presentation, normalization, selection, workspace-scoped resilient
  local persistence, and a typed change outcome. The choice survives reload,
  never enters collaborative state, and the workspace coordinator retains
  surface mutation, PDF activation, URL synchronization, and PDF rerendering
  after geometry changes.
- PDF only activates an open PDF or the first project PDF when available; an
  empty project explains that a PDF must be added instead of showing a broken
  viewer.
- Local tab state is scoped to the current workspace. Switching workspaces
  reconciles it against the new authorized snapshot so a stale tab cannot show
  a resource from another workspace.
- In workspace mode, when at least one resource tab is open, a compact context
  overview lists all permanent and resource tabs from that same local state. It
  can activate any context and close only resource tabs; it does not own a
  parallel tab model or change scholarly resources. Standalone Library omits
  the overview because its visible, horizontally scrollable tab strip is the
  complete navigation model.
- The composed context tab strip derives the six controlled panel targets from
  the same canonical active-tab input used for fixed, resource, and overview
  presentation. It owns fixed labels, kind-qualified PDF labels from stable tab
  identity, publication and candidate title derivation from canonical inputs,
  panel visibility, active resource labels, and PDF-mode presentation plus
  fixed-panel scroll capture and restoration during the same canonical tab
  update. It routes fixed, resource-strip, and overview navigation through one
  typed coordinator boundary. The enclosing context-resource presenter retains
  canonical tab state, authorization reconciliation, resource closure, PDF
  location, resource-panel scroll restoration, tab presentation, focus,
  route-effect sequencing, surface activation, and active-PDF load timing. The
  workspace coordinator supplies authorized content loading, canonical context
  sources, browser-history mutation, and the underlying cross-surface and layout
  effects.
- A bounded resource-context presenter synchronizes the evidence, annotation,
  publication, claim, comment, and candidate Lit owners from the canonical
  workspace snapshot; projects coordinator-resolved evidence links, claim
  links, comments, and project-map inputs across those composed owners after
  Preview rendering while leaving Yjs anchor resolution and render timing to
  the coordinator; configures comment, evidence, claim, and publication owners
  and owns their project-mutation refresh sequencing, success/fallback notice
  selection, failure propagation, and validated claim or evidence passage-link
  delegation while deriving authoring state and routing refresh execution,
  passage navigation, citation insertion, and notice presentation through
  directly bound canonical document, collaboration, refresh, project-file,
  editor-status, history-trigger, citation-control, Library, and toast owners;
  composes the canonical tab-strip projection, selects and
  retains the active resource owner for layout, citation, PDF, and assistant
  consumers; retains the resolved active private-Library artifact for page
  routing, selection capture, and saved-markup projection; captures
  fixed/resource scroll and bound viewer page/focused-annotation state into its
  owned canonical context; derives the
  canonical page update from each viewer page change and applies workspace and
  private-PDF replacement through its bound route owners while leaving concrete
  browser-history mutation to those owners;
  derives the
  authorized active-PDF load from canonical project, Library, and linked-PDF
  catalogs; supplies it to a bounded PDF context session that applies the narrow
  viewer binding, rejects stale load completions, retains rendered context and
  project-PDF identity, restores resource scroll, configures document
  navigation, presents active-resource failures, and exposes viewer state and
  layout resize access; routes remain with the presenter, which sends captured
  selections to the private-highlight composer or project-annotation form from
  the session's retained project-PDF identity;
  derives the authorized publication, project-PDF, private-or-linked PDF, and
  candidate identity sets from the canonical project and Library catalogs;
  and owns private-PDF inspector context, artifact-change markup reset, toolbar
  counts, export-target presentation, and page-local saved-markup and newest-
  drawing undo projection from coordinator-supplied canonical Library inputs.
  The same presenter synchronizes tool choice, inspector open/close lifecycle,
  highlight/note draft composition and clearing, and highlight, note, and markup
  edit/selection presentation across the markup layer, inspector, and toolbar,
  and owns their local private-PDF action and completion routing, including
  citation readiness feedback, saved-highlight artifact lookup and post-open
  inspector status, collision-safe project-reference preparation,
  validated link transport, and canonical catalog lookup when restoring a
  supplied resource route or opening project-map resources. Annotation intents
  resolve through the same retained catalog to their annotation form and
  project PDF, while active project-note shares resolve to bounded notice text.
  The presenter configures the project-map workspace and binds annotation,
  claim, candidate, note, PDF, and publication routes across its composed Lit
  owners; document, project, people, and Preview-section routes remain with the
  application coordinator. The presenter also configures the project-evidence
  panel and owns annotation-form cleanup and selection, edit and PDF routes,
  fragment-removal refresh sequencing, notice dispatch, and passage-link
  validation and delegation. Mutation completion policy, refresh transport,
  canonical authoring-state derivation, and passage navigation remain in the
  application coordinator. The presenter configures the claim list and
  publication list/context panels and routes claim annotations, publication
  context, citation insertion, and paper opening among its composed Lit owners.
  Mutation consequences and cross-resource navigation remain in the
  application coordinator; passage effects and Library refresh delegate to
  their directly bound owners.
  Typed publication-paper choices dispatch through the same
  project, private-Library, and shared-reference PDF routes. The presenter also
  derives active-publication citation readiness and maps explicit active
  publication or sole-linked project-PDF citation intents to a key and optional
  page locator. It delegates syntax projection to the source citation control
  and Yjs insertion to editor status. After successful insertion, editor status
  activates Write before presenting completion. It also resolves citation keys case-insensitively
  and selects the sole linked project PDF for a supported page locator, falling
  back to publication context. Its route binding consumes canonical refresh,
  citation-insertion, passage-selection, authoring, collaboration, and notice
  owners directly instead of duplicating them as callback adapters. Project and Library snapshots come
  from its existing context source; linked-reference PDFs come from its owned
  validated catalog, so none are duplicated on the route binding and the owned
  catalog is not fed back through the context source. The private-PDF project
  binding consumes API scope plus editor-status and reference-Library owners
  directly for caret readiness, snapshot acceptance, markup completion, and
  artifact opening; it does not duplicate those effects or the presenter's own
  PDF navigation as callbacks. It delegates citation projection, Yjs insertion, tab reconciliation,
  cross-resource navigation, and history mutation through typed callbacks. It applies the viewer's
  text-selection, selected-private-markup, and draft-selection cleanup effects
  directly through its narrow bound-viewer capability.
  It synchronizes active project-PDF annotations and private highlights through
  the bound viewer. From its bound project, Library, API, assistant, and route
  sources it reconciles authorization and owns complete workspace-resource
  presentation, assistant-availability refresh, incidental route
  synchronization, and linked-reference PDF catalog loading, validation,
  storage, authorization projection, and optional downstream presentation. The
  coordinator retains canonical snapshot acceptance, Library refresh and load
  timing, project-selection persistence, remaining page gestures, mutation
  consequences, and notification policy.
- Reconciliation authorizes `pdf:` tabs from the workspace snapshot and
  `library-pdf:` tabs from the current owner-library snapshot; neither scope
  grants the other.
- Publications, PDFs, annotations, claims, model candidates, and typed
  relationships remain shared durable resources behind the existing workspace
  authorization boundary. Context navigation addresses them by stable resource
  ids, never by title, citation key, or filename.
- `PublicationPdfLink` is a stable, durable, workspace-scoped many-to-many
  association with a unique publication/PDF pair. It projects `has-artifact`
  from publication to PDF in workspace knowledge navigation.
- Opening or Command-clicking a source citation with exactly one available
  explicitly linked project, private-Library, or shared-reference PDF opens or
  focuses that PDF in Context. A supported numeric page locator opens its first
  page; a citation without a locator resumes the PDF's retained reading page.
  Citations with zero or several available PDFs and direct publication
  navigation focus publication context instead of guessing an artifact.
  That view lists zero, one, or several explicitly linked PDFs; selecting one
  opens its resource-keyed PDF tab. With no link, publication metadata remains
  useful and the view presents an honest unlinked state rather than a broken
  viewer.
- Every active project, private-Library, or shared-reference PDF exposes an
  in-reader **About this paper** overlay. It projects canonical connected
  reference metadata without changing the PDF resource tab, page, zoom, scroll,
  selection, or canonical state. An unlinked PDF presents an honest empty state.
- An imported PDF with no publication link remains a usable standalone PDF
  context. Linking or unlinking it is explicit and never deletes the PDF,
  publication, or annotations.
- An unused imported PDF can be explicitly removed from its project together
  with its stored bytes. Removal is blocked with dependency counts while any
  highlight or publication/PDF link still refers to it; relationships are
  never silently cascaded from a rail action.
- An unlinked PDF exposes an inline DOI intake with separate lookup, reviewed
  acceptance, and cancellation states. Successful **Add to library & connect**
  opens the stable publication context but never inserts manuscript syntax.
- The bounded DOI-intake view owns local DOI and citation-key values, reviewed
  metadata, linked references, busy and status presentation, and focus
  transitions. Typed intents enter the application-owned workflow and API
  boundary; rendering alone cannot mutate the Library or project.
- Opening an annotation focuses its PDF, page, and stored highlight. Navigating
  from that annotation to a manuscript passage restores the Authoring surface
  and selects only a currently resolved durable anchor. The project-file owner
  applies file or entry fallback, Write mode, normalized selection, and editor
  reveal through its bound authoring capabilities.
- **Add to library**, **Cite in manuscript**, and **Connect as evidence** are
  separate, labelled commands. Context navigation has no implicit mutation
  side effects.
- Activating **Library** refreshes the current owner's authorized library in
  place. Contextual **Manage in library** actions focus that same tab, clear
  filters that would hide the selected reference, reveal its row, and open its
  details instead of opening a modal or creating another tab.
- On narrow screens, only Authoring or Context is presented as the primary
  surface. A keyboard-operable switch changes surfaces without discarding the
  current tab or any per-tab reading position.

### Interaction Contracts

- The tab list uses standard tab semantics: the container has `tablist`, each
  tab has `tab`, the active tab exposes `aria-selected="true"`, and its content
  has `tabpanel` with an accessible label relationship.
- The tab row owns active-context status and page navigation. A PDF resource's
  stable, kind-qualified Kirjolab ID appears in its tab instead of its mutable,
  potentially confusing filename, and each closable resource tab integrates
  its own labelled close icon. The filename remains available in PDF metadata
  and download surfaces.
- Left/Right Arrow moves tab focus, Home/End reaches the first/last tab, Enter
  or Space activates a focused tab, and a close control is independently
  labelled. Closing the active resource selects the nearest remaining tab;
  permanent Preview, Library, and Writing assistant tabs are never removed.
- Opening an existing resource tab activates it without changing tab order or
  resetting its reading position.
- Automatic navigation opens or focuses a kind-qualified resource tab. It never
  closes another tab; only the resource's explicit close icon does so.
- The context overview projects the same stable tab order, active state, labels,
  and close rules as the visible tab strip.
- Selecting text in a visible PDF populates an annotation draft for that exact
  PDF and page and immediately paints its pending geometry over the page so
  the researcher does not lose visual context. Its PDF target is locked to the
  visible artifact. Saving the draft remains an explicit durable action.
- Reference intake is folded by default because identification is a distinct
  research task. A PDF with exactly one linked publication exposes a labelled
  citation action beside evidence capture. It inserts the current one-based PDF
  page as a conventional `p. N` locator; linking a highlight to selected
  manuscript prose remains a separate labelled save action.
- The bounded project annotation composer derives its own visibility, citation
  label and availability, active highlight-tool presentation, and undo
  availability from explicit inputs. It owns highlight creation and stroke-
  extension transport, Valibot response validation, editing and undo-state
  updates, optional note-update transport, local save status and failure, and a
  completed note-save outcome. It also owns active-PDF projection and outcome
  routing for its nested publication-intake component plus paint-versus-erase
  capture persistence, overlap classification, and typed completion outcomes.
  Its context-resource presenter applies tool and draft-clearing effects through
  the bounded viewer, routes citation and evidence-panel intents across composed
  Lit owners, supplies nested-intake API configuration, canonical publication
  lookup, navigation, and notification routes, owns intake refresh plus
  completed-workflow refresh, optional manuscript-link, and notice sequencing,
  validates supplied authoring state and delegates passage-link transport to the
  appropriate child, while canonical refresh execution and notice presentation
  remain workspace-coordinator inputs.
  The form also owns toolbar tool commits, viewer-
  highlight edit/reveal-versus-erase routing, and completed undo presentation.
  The workspace coordinator retains PDF gestures,
  manuscript linking, canonical refresh, publication
  navigation, and insertion policy behind typed callbacks.
- Citing a visible publication requires an explicit command and a valid current
  remembered Yjs-relative editor insertion point. If no safe insertion point
  exists, the command is unavailable; it never falls back to position zero or
  guesses.
- Linking a PDF to a publication requires an explicit action against two known
  resources in the current workspace. It does not cite the publication or
  connect an annotation to manuscript prose.
- DOI lookup and cancellation are non-mutating. Acceptance remains disabled
  while a request is active, and a response for a PDF that is no longer active
  cannot replace the current context.

### API Contracts

- `WorkspaceSnapshot.publicationPdfLinks` contains durable
  `PublicationPdfLink` representations with stable id, publication id, PDF id,
  and creation time.
- `POST /api/workspaces/{id}/publication-pdf-links` accepts a known
  `publicationId` and `pdfId`, creates at most one association for the pair, and
  returns the link representation.
- `DELETE /api/workspaces/{id}/publication-pdf-links/{linkId}` removes only the
  association and returns an empty successful response.
- `POST /api/workspaces/{id}/annotation-links` accepts one annotation draft and
  one current manuscript passage selector. It validates both before inserting
  the annotation and passage link in one SQLite transaction, returning both
  resources; stale input leaves neither row behind.
- `POST /api/workspaces/{id}/publication-intake/preview` returns bounded,
  fingerprinted DOI metadata without mutation.
- `POST /api/workspaces/{id}/publication-intake/accept` refetches reviewed
  metadata and atomically creates or reuses canonical publication state plus
  the explicit PDF link.

### Anti-Patterns

- Do not render the preview, PDF, and editor as three mandatory document-width
  panes.
- Do not remove or make the Preview tab closable.
- Do not remove, duplicate, or make the Library tab closable.
- Do not move, duplicate, or make the Writing assistant tab closable.
- Do not identify open tabs by mutable citation key, title, or filename, and do
  not derive visible PDF tab labels from filenames.
- Do not persist ephemeral context navigation as collaborative workspace state.
- Do not reload a PDF from page one merely because another tab was viewed.
- Do not create a library record, citation, annotation, claim, or relationship
  as a side effect of opening or switching context.
- Do not expose project evidence controls or treat private PDF selection as a
  durable mutation while a private library PDF is active.
- Do not present project handoff as one action that silently links a reference,
  changes artifact rights, or shares more than the selected resource.
- Do not assume every publication has exactly one PDF.
- Do not infer a publication/PDF association from citation key, DOI, title,
  author, filename, or search similarity.
- Do not delete a publication, PDF, or annotation when an artifact link is
  removed.
- Do not navigate a stale manuscript anchor or silently recover it by quote or
  offset fallback.
- Do not make pointer interaction the only way to switch, pin, close, or act on
  a context.

## Contract

- The project PDF import control exposes a distinct accessible name even when
  its native file input is visually hidden behind a task button. Bibliographic
  file import belongs to the private Library intake boundary, not this rail.

### Definition of Done

- [x] The right-hand preview becomes a tabbed context pane with a permanent
      Preview tab, permanent Library tab, permanent Writing assistant tab, and
      resource-keyed publication/PDF tabs.
- [x] Outline & hints is a permanent project Context destination with stable
      route restoration, independent scroll, and keyboard access, while
      standalone Library excludes it.
- [x] Library browsing and management remain beside authoring without a modal
      covering the workspace.
- [x] Opening the same publication, PDF, or annotation twice focuses one
      existing resource tab instead of creating duplicates.
- [x] Preview scroll and each PDF's page, scroll, and focused annotation survive
      tab switches.
- [x] Preview and standalone Library readers can hide and restore global
      navigation while keeping their context strip available.
- [x] A PDF can be read and selected beside the live authoring editor without a
      modal covering either surface.
- [x] Resource tabs remain open until their labelled close icons are activated,
      and tabs can be navigated entirely by keyboard.
- [x] Desktop users can resize Authoring and Context by pointer or keyboard,
      reset the split, keep all permanent tabs at one width, and retain a
      separate PDF reading proportion.
- [x] Citation and annotation navigation focus the appropriate publication,
      PDF evidence, or resolved manuscript passage.
- [x] Citing from an identified project PDF inserts its current page as a
      portable locator, and activating an unambiguous numeric locator returns to
      that PDF page.
- [x] A publication context lists all explicitly linked PDF artifacts, supports
      explicit link/unlink actions, and remains useful when none are linked.
- [x] Publication/PDF associations appear as typed `has-artifact` connections
      and support many-to-many resource pairs.
- [x] Add-to-library, cite, and connect-evidence commands are visibly distinct
      and have no implicit cross-effects.
- [x] Grounded model candidates open as resource-keyed Context tabs with
      original/replacement regions, provenance links, and explicit apply/reject
      actions.
- [x] The assistant-generation presenter binds once to canonical candidate,
      project-PDF, project snapshot, Library-refresh, assistant-tab, and no-
      evidence notice routes supplied by the context-resource presenter; task,
      result, and candidate workflows do not repeat those resource callbacks.
- [x] The same presenter binds application-owned generation inputs and
      consequences once through one workflow coordinator; candidate, result,
      and control wiring do not maintain overlapping callback contracts.
- [x] The assistant presenter binds authoring manuscript, passage resolution,
      source revision, and collaboration stability once, then derives generation
      input, availability, target presentation, and snapshot readiness from those
      sources plus its canonical project route.
- [x] Candidate review presentation delegates from Context with candidate
      identity, canonical snapshot, and scroll position; the assistant presenter
      supplies its owned decision, source revision, and collaboration stability.
- [x] A bounded light-DOM candidate list owns revision and claim-draft
      summaries, empty-state, and review-opening intent presentation while
      generation, canonical candidate state, context navigation, applicability
      checks, and decisions remain with the application coordinator.
- [x] A bounded light-DOM context overview owns overflow visibility, counts, tab
      summaries, and activate and close intent presentation while its composed
      parent owns title derivation; routing, canonical context state, focus
      restoration, and transitions remain with the application coordinator.
- [x] A bounded light-DOM resource-tab strip owns tab and close-action markup,
      active-state presentation, panel associations, and activate and close
      intents. Its composed parent owns cross-tab keyboard focus and panel
      labelling plus title derivation, while routing, canonical context state,
      and transitions remain with the application coordinator.
- [x] The composed context tab strip owns fixed-tab keyboard presentation and
      fixed and canonical resource title derivation, all controlled-panel
      visibility, active resource labels, and PDF-mode state plus fixed-panel
      scroll capture and restoration, and routes its fixed, resource-strip, and
      overview intents through one typed boundary. Canonical context state,
      authorized loading, content rendering, resource-panel scroll, route
      synchronization, and transitions remain with the application coordinator.
- [x] A bounded light-DOM project evidence panel owns project-PDF and annotation
      grouping, counts, expanded state, grounding selection, passage-link
      presentation, stroke controls, project-PDF input validation and import
      transport, guarded removal transport, highlight-fragment update and delete
      transport with retryable local status and typed deletion completion, and annotation-passage-link
      transport from a coordinator-validated typed passage. Yjs selection
      validation, grounding authority, canonical refresh transport, passage
      linking, passage navigation, and mutation completion policy remain outside
      it behind separate typed workspace and assistant bindings. Its enclosing
      resource presenter owns annotation-form synchronization, PDF routing,
      refresh sequencing, mutation failure copy, passage and mutation routing,
      and notice dispatch among the Lit resources it composes; the application
      coordinator supplies those canonical effects once.
- [x] Narrow layouts expose an explicit Authoring/Context switch and preserve
      the hidden surface's local state.
- [x] Refresh, copied URLs, and browser Back restore authorized file, view,
      context, and PDF-location selections without persisting transient drafts.
- [x] Browser coverage proves tab identity, reading-position restoration,
      keyboard behavior, mutation boundaries, and responsive switching.
- [x] An unlinked PDF can be identified by reviewed DOI metadata and connected
      to stable publication context without citing the manuscript.
- [x] An owner can open a private library PDF in a distinct private resource
      tab, restore its local page, and leave project state unchanged.
- [x] An owner can explicitly save a selected private PDF quotation, revisit
      its page, and keep that highlight outside project evidence state.
- [x] An owner can explicitly link a private PDF's reference, review rights,
      share or revoke its PDF snapshot, and independently share or revoke a
      saved highlight from the reader.
- [x] Standalone Library tabs and active PDF controls occupy the global header
      without reserving a second horizontal strip above the document.

### Regression Guardrails

- Preview, Library, and Writing assistant must remain present, unique, and
  non-closable.
- An open resource target must map to at most one tab by kind-qualified stable
  id.
- Switching or closing tabs must not send Yjs updates or resource mutation
  requests.
- Following context must never replace any open tab.
- Per-tab reading state must be scoped by resource identity and must not leak
  between PDFs.
- Context tabs must be reconciled on workspace changes and must not retain a
  representation that is absent from the newly authorized snapshot.
- Workspace query state must accept only bounded known values, omit defaults,
  preserve parameters owned by other features, and fall back to Preview or the
  entry file when a requested stable id is absent or unauthorized.
- Project-rail resizing must not enter the workspace URL or collaborative
  state, expose horizontal page overflow, or reduce either primary desktop
  document surface below its declared readable minimum.
- Candidate tabs must be authorized by candidate id and must not persist their
  local open, active, or scroll state into candidate provenance.
- The PDF.js viewer shows one page in single-page mode and schedules bounded
  rendering in continuous and spread modes. Its display runtime, viewer, CSS,
  and worker come from the same pinned release.
- PDF selections and highlights remain external to immutable PDF bytes.
- A rapid sequence of PDF opens must discard stale loading tasks before they
  can replace the active artifact, status, or reading position.
- Workspace authorization still applies to every publication and candidate
  representation, PDF stream, annotation mutation, relationship action, and
  candidate apply/reject action.
- Owner-library authorization applies independently to every private PDF tab
  and stream; a private artifact id never becomes workspace authorization.
- Publication/PDF links must reference existing resources in the same
  workspace, reject duplicate pairs, and never depend on metadata matching.
- Removing a publication/PDF link must leave both endpoint resources and all
  annotations unchanged.
- A narrow-layout surface switch must preserve editor selection, collaboration
  ownership, active context tab, and reading positions.
- User-provided publication and annotation metadata must render through text
  nodes rather than HTML insertion.
- Research search temporarily replaces the collection inventory and clearing
  the query restores it without changing durable resources.
- Atomic annotation/passage creation must validate the current manuscript
  revision and exact range before either resource is inserted.

### Scenarios

**Scenario: Writer compares prose with its rendered form**

- Given: Authoring and the Preview context are visible
- When: the researcher edits collaborative Markdown
- Then: the permanent Preview tab updates without losing its reading position
  merely because another context was previously viewed

**Scenario: Citation opens research context**

- Given: the manuscript references a known stable publication
- When: the researcher opens that citation
- Then: Kirjolab opens its sole linked PDF at a supported cited page, or
  activates publication context when the artifact or page is ambiguous,
  without changing the manuscript or library

**Scenario: Visible PDF page becomes a citation locator**

- Given: a project PDF has exactly one linked publication and the manuscript has
  a remembered caret
- When: the researcher cites the PDF from page 270
- Then: Kirjolab inserts an ordinary `:cite` directive with `locator="p. 270"`
  into canonical Markdown

**Scenario: Evidence remains in place while writing**

- Given: a PDF tab is open on a page with a focused annotation
- When: the researcher switches to Preview and then returns to the PDF
- Then: the same PDF tab restores its page, scroll position, and highlight

**Scenario: Publication exposes several local artifacts**

- Given: a publication has two explicit PDF associations
- When: the researcher opens its publication context
- Then: both artifacts are listed as `has-artifact` relationships and each can
  open one resource-keyed PDF tab

**Scenario: Publication has no local artifact**

- Given: a publication has no explicit PDF association
- When: the researcher opens it from a citation
- Then: Kirjolab shows its publication metadata and an unlinked state without
  guessing a PDF from a title, DOI, or filename

**Scenario: Visible source becomes evidence**

- Given: a PDF is visible beside the authoring editor
- When: the researcher selects source text and explicitly saves it
- Then: Kirjolab atomically creates an annotation for that PDF and page plus a
  durable link to the selected prose while preserving the authoring context

**Scenario: Navigation does not imply authorship**

- Given: a publication or PDF is open in the context pane
- When: the researcher switches, pins, or closes its tab
- Then: Kirjolab performs no library, citation, annotation, claim, or link
  mutation

**Scenario: Permanent tabs preserve the split**

- Given: the researcher has resized the Authoring and Context panes
- When: they switch among Preview, Library, and Writing assistant
- Then: both panes retain the same widths across the tab switch

**Scenario: Assistant drafts into review context**

- Given: the researcher selected manuscript text and grounding evidence
- When: they explicitly draft a revision from the Writing assistant tab
- Then: one candidate review tab opens while Writing assistant remains present
  and the manuscript remains unchanged until explicit application

**Scenario: Unlinked PDF becomes reviewed working memory**

- Given: an imported PDF has no publication association
- When: the researcher previews a DOI, reviews its key, and explicitly accepts
- Then: the publication and PDF link appear atomically, publication context
  opens, and canonical manuscript text is unchanged

**Scenario: Context collapses to one surface**

- Given: the viewport cannot keep both editor and context readable
- When: the researcher switches from Authoring to Context and back
- Then: only one primary surface is shown at a time and both surfaces retain
  their selections and reading state

**Scenario: Application navigation fits a phone viewport**

- Given: the researcher opens a workspace or the standalone Library on a phone
- When: the global navigation and available context tabs are rendered
- Then: controls occupy two non-overlapping rows, remain within the viewport,
  and the document has no horizontal page overflow

**Scenario: Private library PDF remains private while highlighting**

- Given: an owner-private library record has an attached PDF
- When: the owner selects text, explicitly saves a private highlight, revisits
  its page, visits Library, and opens the PDF again
- Then: one `library-pdf:` tab retains private reading context without exposing
  project evidence controls or changing the project snapshot

**Scenario: Standalone PDF uses one header row**

- Given: an owner opens a private PDF from the standalone Library
- When: its resource tab and private-reader controls become active
- Then: the PDF tab and resource actions share the global header without a
  duplicate Library label, project sharing is absent, page navigation appears
  only in the left rail, and the document begins immediately below the header

**Scenario: Closing a standalone PDF returns to Library**

- Given: an owner opened a private PDF from `/library`
- When: the owner closes its active resource tab
- Then: the permanent Library tab and panel are active at `/library`, not the
  neighboring Writing assistant destination

**Scenario: Private research enters a project explicitly**

- Given: a private PDF reference is not linked and its artifact is not marked
  shareable
- When: the owner links the reference, records shareable rights, shares the PDF,
  and separately shares one saved highlight
- Then: each state advances only after its own command, PDF and highlight shares
  can be revoked independently, and no citation is inserted into the manuscript
