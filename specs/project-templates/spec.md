# Feature: Project Templates

## Blueprint

### Context

Researchers repeatedly use the same paper structures, publication settings,
and supporting files. Kirjolab should offer useful built-in starting points and
let an owner promote a current project into a reusable personal template
without copying private research or creating a live dependency on the source.

### Architecture

- Built-in templates use the same versioned `ProjectTemplateSeed` contract as
  personal templates and ship from an application-owned registry.
- The initial built-ins are Guided starter, Blank project, Research article,
  and Literature review. Built-in ids and content are stable application data.
- Authored built-in template labels sit directly below their target headings,
  without an empty line separating the heading from `::label[id]`.
- Blank-project preview and the empty editor explain that chapter sections
  begin with level-two (`##`) headings while keeping `main.md` genuinely empty.
- An owner-keyed `ProjectTemplateCatalog` Durable Object stores at most 50
  personal template records with bounded name, description, sanitized seed,
  and timestamps. It is separate from project navigation and collaboration.
- A sanitized seed contains the Markdown file tree, optional persisted entry
  path, empty folders, portable BibTeX, and publication profile. An omitted
  entry uses normal `main.md`/first-file resolution. It excludes images and all PDFs,
  annotations, claims, comments, candidates, private research shares,
  collaborators, share capabilities, history, and milestones.
- Promotion captures the current project head. Replacing a personal template
  is explicit and owner-only; it never changes projects already created from
  that template. One bounded save dialog owns visible personal-template
  replacement choices, local name and description values, loading and
  replacement copy, focus, cancellation, a once-bound typed template source,
  pre-open and post-save catalog refresh, retryable load errors, persistence,
  replacement-option synchronization, and successful-save notification timing.
  The starting-point browser retains catalog and hidden-template authority; the
  workspace coordinator only connects it and the global toast outlet. The
  workspace-settings owner dismisses itself and supplies the current project
  title when starting this workflow.
- Active projects available to the researcher appear as one-off starting
  points. Selecting one lazily previews its current sanitized structure;
  creation derives a transient `ProjectTemplateSeed` from its authorized
  current snapshot without saving another personal template.
- Creating a project from a template initializes normal project access,
  instantiates an independent `DocumentRoom`, records revision zero, and then
  registers the project in the owner catalog. Blank and built-in creation use
  the same path as personal templates.
- The New project surface previews each template's bounded file and folder
  structure, bibliography presence, and publication setup. Clicking a template
  row selects and previews it in one action. The dedicated `/projects/new`
  surface progresses through **Starting point**, **Project setup** (title),
  and **Review and create**. **Create project** is the only mutating confirmation.
  Back preserves the current selection and title. The initial structural preview remains explicitly unselected,
  so pressed semantics, form state, and submit state agree. Personal templates
  can be removed there; removal hides the
  template immediately, offers **Undo** for six seconds, and only then deletes it.
  Project settings exposes **Save as template** for creating or explicitly
  replacing one.
- One bounded Lit component owns project-title input, starting-point grouping,
  template-catalog and existing-project preview requests, project creation and
  personal-template deletion, response validation, post-delete catalog refresh,
  the fetched template catalog, optimistic hidden-template state, the six-second
  delayed commit and Undo lifecycle, its derived visible-template view, local
  selection, preview and loading presentation, create readiness and status,
  standalone step progression, inline import routing and progress, canonical successful-result navigation,
  editor entry-trigger navigation, loading-state entry, post-load
  focus, load-failure presentation, a once-bound canonical workspace-catalog
  source used by every refresh path, and a typed import binding. `WorkspaceApp`
  retains catalog authority, import workflows, replacement-
  option consumption, and the global toast outlet. Every successful template-
  catalog refresh reports the component's derived visible-template view through
  the same typed change binding used by optimistic deletion and Undo.
- The template-save Lit dialog owns create-or-replace form state, promotion
  requests, saved-summary validation, duplicate-submit gating, local progress
  and error presentation, create-or-replace success wording, and shared-catalog
  refresh through its bound source. It presents success through the supplied
  global toast outlet.
- Project creation uses ordinary document focus order and a visible progress
  indicator. Continue focuses the title field; Review focuses confirmation.
  Cancel returns to the dashboard. Import panels render inline and keep the
  progress indicator synchronized with setup, review, and busy states.
  Existing modal owners retain their native modal contracts where still used.
- The dashboard and editor New project actions use `/projects/new`; legacy
  editor `?create=1` links redirect there. The page initializes neither the
  manuscript editor nor project collaboration/offline state. Source ZIPs and
  native ZIPs share **Import project ZIP**; LaTeX and GitHub remain explicit
  starting points. [ADR-243](../../docs/adrs/implemented/ADR-243-guide-project-creation-and-normalize-source-archives.yaml)
  records this boundary.

### API Contracts

- `GET /api/project-templates` returns the built-in templates followed by the
  verified owner's personal templates. Seeds and file contents are not returned
  in list data. Each summary includes at most eight file paths and eight folder
  paths plus total counts, bibliography presence, and publication settings for
  the interactive preview.
- `DELETE /api/project-templates/{id}` deletes only an owner-created template.
- `POST /api/workspaces/{id}/template` promotes the current project. A bounded
  optional `templateId` replaces one personal template owned by the caller.
- `POST /api/workspaces` accepts an optional bounded `templateId`; omission
  retains the Guided starter default for compatibility. It alternatively
  accepts one bounded `sourceWorkspaceId`; the two source fields are mutually
  exclusive.
- `GET /api/workspaces/{id}/template-preview` returns the same bounded,
  content-free preview for an accessible existing project after checking
  current project authorization.

### Anti-Patterns

- Do not implement templates as hidden projects or complete revision seeds.
- Do not store template source in `WorkspaceCatalog`.
- Do not copy private research, project access, or logical history into a
  template.
- Do not keep a live link between a template, its source project, and projects
  created from it.
- Do not silently overwrite a personal template when a name collides.

## Contract

### Definition of Done

- [x] New projects can start from four distinct built-in structures.
- [x] Owners can promote the current project into a named personal template.
- [x] Owners can explicitly replace or delete a personal template.
- [x] Researchers can create directly from the current sanitized structure of
      an existing accessible project without persisting a personal template.
- [x] Template instantiation preserves files, entry choice, folders, BibTeX,
      and publication settings while creating an independent project and
      revision history.
- [x] Promotion excludes every private research, collaboration, binary, and
      history representation.
- [x] New-project and project-settings UI expose the workflow without adding a
      second project browser.
- [x] Researchers can browse template structure and publication settings before
      explicitly choosing the template used for creation.
- [x] Domain, Workers, API, and browser tests cover the critical behavior.

### Regression Guardrails

- Template names are non-empty and at most 120 characters; descriptions are at
  most 500 characters; each seed inherits project file-count and composed-byte
  bounds; owners retain at most 50 personal templates.
- Built-in templates cannot be replaced or deleted.
- A missing, foreign, or malformed personal template id does not create a
  project or disclose template metadata.
- A missing or no-longer-accessible source project does not create a project or
  disclose its structure. A request cannot combine a stored template with an
  existing-project source.
- Project creation registers the catalog entry only after access and document
  initialization succeed.
- Existing duplication, revision branching, and default starter creation keep
  their current semantics.
- A superseded existing-project preview response cannot replace the currently
  previewed starting point or enable creation for the wrong project.

### Verification

- Pure tests validate built-in seeds, sanitized projection, bounds, and input
  guards.
- Workers tests validate personal persistence, ownership isolation,
  replacement, deletion, and independent template instantiation.
- Browser coverage creates projects from built-in and personal templates and
  verifies the promotion workflow.
- Component coverage verifies promotion payloads, validated create and replace
  outcomes, and provider or malformed-response failures.

### Scenarios

**Scenario: Researcher starts a literature review**

- Given: the built-in template registry is available
- When: they choose Literature review and enter a project title
- Then: Kirjolab creates an isolated project with the review structure and no
  private research state

**Scenario: Researcher promotes a common structure**

- Given: an owner has arranged reusable Markdown files and publication settings
- When: they save the current project as a personal template
- Then: the template catalog retains a sanitized independent seed and lists it
  in New project

**Scenario: Researcher reuses an existing project once**

- Given: the researcher can access a project with a useful current structure
- When: they choose that project directly in New project
- Then: Kirjolab previews and creates from its sanitized current structure
  without storing a personal template or copying private research and history

**Scenario: Researcher refreshes a personal template**

- Given: a personal template and a newer project structure
- When: the owner explicitly replaces that template from the current project
- Then: future projects use the new seed while existing projects remain
  unchanged
