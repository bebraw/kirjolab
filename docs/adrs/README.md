# Architecture decision records

Each decision has one canonical YAML file in this directory. The index lists [proposals](#proposed-adrs), [accepted decisions](#accepted-adrs) and [implemented decisions](#implemented-adrs). Look up a rule by name to see its current answer, the decisions that changed it and the evidence for each revision. [Query the decision log](#query-the-decision-log)

## Author a decision

Add or update an ADR in the same change set when a choice establishes a lasting constraint, selects between credible alternatives, accepts a significant trade-off or amends an earlier decision.

1. Copy the [proposal template](./proposed/ADR-000-template.yaml) to `proposed/ADR-NNN-short-title.yaml` using the next sequential ID. Record the context, decision and trade-offs. Use Markdown within the YAML prose fields. [ADR authoring guidance](../../.asdlc/practices/adr-authoring.md)
2. When approved, move the record to `accepted/` and set its status and date. Move it to `implemented/` once the change is in use. Keep fully superseded decisions in `implemented/` with status `superseded`. Use the partial-supersession fields when only some clauses change.
3. Add or update the decision's row in the lifecycle tables. Run `npm run check:adrs` from the repository root to check IDs, metadata, index entries and links.
4. When publishing a rule, define its question and answer options in [project-rules.yaml](./project-rules.yaml). Give a changed answer meaning a new option ID. For an amendment, put the previous revision's ADR ID in `replaces`.
5. For rules verified by unit, Worker or tooling tests, put the rule revision and evidence in the ADR. For histories that cite a browser suite, workflow, configuration, implementation or written policy, put the revisions in [source-revisions.json](./source-revisions.json), keyed by their owning ADR. Use the replay command below with `--write-index` to refresh the published answers, then run `--check`.

## Query the decision log

Run the commands from Kirjolab’s root. The replay uses the [pinned template reader](https://github.com/bebraw/vibe-template/tree/24320f20db6a2bada7d35eec4ec7a0a2c93146fd/scripts). Prepare its checkout once, then reuse it for subsequent queries.

```sh
TEMPLATE_DIR=$(mktemp -d)
git clone --no-checkout https://github.com/bebraw/vibe-template.git "$TEMPLATE_DIR"
git -C "$TEMPLATE_DIR" checkout --detach 24320f20db6a2bada7d35eec4ec7a0a2c93146fd
nvm install "$(cat "$TEMPLATE_DIR/.nvmrc")"
npm --prefix "$TEMPLATE_DIR" ci
```

```sh
node docs/adrs/replay.mjs "$TEMPLATE_DIR" pdf-citation-key-refinement
node docs/adrs/replay.mjs "$TEMPLATE_DIR" ADR-247
node docs/adrs/replay.mjs "$TEMPLATE_DIR" --json
node docs/adrs/replay.mjs "$TEMPLATE_DIR" --check
ADR_TEMPLATE_DIR="$TEMPLATE_DIR" node --test docs/adrs/replay.test.mjs
```

A rule lookup shows its current and historical answers. An ADR lookup gives its title, status, canonical file and the histories it contributed to. JSON includes the vocabulary and ordered revisions. The replay check validates rule coverage, predecessors, evidence paths and the generated sections below. [Rules with test evidence](#rules-with-test-evidence) · [Rules with other repository sources](#rules-with-other-repository-sources)

## Proposed ADRs

| ADR                                         | Status   | Summary                            |
| ------------------------------------------- | -------- | ---------------------------------- |
| [ADR-000](./proposed/ADR-000-template.yaml) | Proposed | Template for drafting future ADRs. |

## Accepted ADRs

No accepted-but-unimplemented ADRs.

## Implemented ADRs

| ADR                                                                                         | Status               | Summary                                                                                                         |
| ------------------------------------------------------------------------------------------- | -------------------- | --------------------------------------------------------------------------------------------------------------- |
| [ADR-259](./implemented/ADR-259-scope-development-tool-overrides.yaml)                      | Implemented          | Limit temporary minimatch and Zod overrides to the affected development tools.                                  |
| [ADR-258](./implemented/ADR-258-explore-symbols-on-demand.yaml)                             | Implemented          | Explore symbols with TypeScript and Fallow, with optional local SQLite indexing.                                |
| [ADR-257](./implemented/ADR-257-store-canonical-yaml-decisions.yaml)                        | Implemented          | Author and query one YAML record per decision in the existing lifecycle directories.                            |
| [ADR-256](./implemented/ADR-256-use-pdfjs-viewer-components.yaml)                           | Implemented          | Delegate paper layout, zoom, and page rendering to PDF.js viewer components under Kirjolab's evidence tools.    |
| [ADR-255](./implemented/ADR-255-package-the-gateway-model-companion.yaml)                   | Implemented          | Distribute the forwarding companion through npm and support one authenticated HTTPS model gateway.              |
| [ADR-254](./implemented/ADR-254-summarize-the-manuscript-outline-on-demand.yaml)            | Implemented          | Add disposable reverse-outline summaries with explicit generation and bounded section inputs.                   |
| [ADR-253](./implemented/ADR-253-use-the-mcp-sdk-handler-directly.yaml)                      | Implemented          | Use the MCP SDK's stateless handler directly and remove the Agents production build-tool dependency path.       |
| [ADR-252](./implemented/ADR-252-place-navigation-restore-in-surface-controls.yaml)          | Implemented          | Place Library navigation restoration in normal-flow action and PDF rail slots under one control owner.          |
| [ADR-251](./implemented/ADR-251-rewrite-anonymous-pdf-reviews.yaml)                         | Implemented          | Rewrite anonymous reviews with sanitized annotation authors, metadata removal, and validated fresh PDF bytes.   |
| [ADR-249](./implemented/ADR-249-share-immutable-annotated-pdf-copies.yaml)                  | Implemented          | Share immutable annotated PDF copies through recoverable, revocable owner-created bearer links.                 |
| [ADR-250](./implemented/ADR-250-resolve-current-pdf-objects-before-editing.yaml)            | Implemented          | Resolve authoritative PDF revisions before editing and independently verify every exported page.                |
| [ADR-248](./implemented/ADR-248-use-valibot-for-corpus-mcp-schemas.yaml)                    | Implemented          | Define Corpus MCP schemas with Valibot while retaining the SDK transport and required upstream Zod peer.        |
| [ADR-247](./implemented/ADR-247-retire-mcp-peer-overrides.yaml)                             | Implemented          | Replace MCP peer overrides with patched, upstream-compatible Agents and MCP releases.                           |
| [ADR-246](./implemented/ADR-246-place-live-outline-and-hints-in-context.yaml)               | Implemented          | Place the live manuscript outline and local hints in Context with opt-in transient paragraph-purpose analysis.  |
| [ADR-245](./implemented/ADR-245-override-vulnerable-mcp-client-peers.yaml)                  | Superseded           | Override existing vulnerable MCP client peers without changing Agents or the direct MCP server.                 |
| [ADR-244](./implemented/ADR-244-report-unavailable-legacy-history-images.yaml)              | Implemented          | Report unavailable pre-retention-fix historical images while backing up current owner state.                    |
| [ADR-243](./implemented/ADR-243-guide-project-creation-and-normalize-source-archives.yaml)  | Implemented          | Create projects on a dedicated stepwise page and normalize bounded Markdown ZIPs into native metadata.          |
| [ADR-241](./implemented/ADR-241-add-lossless-native-project-archives.yaml)                  | Implemented          | Preserve current project state through paired native ZIP export and import.                                     |
| [ADR-242](./implemented/ADR-242-scope-reference-imports-to-active-project.yaml)             | Implemented          | Default editor BibTeX imports and Library browsing to the active project's reference set.                       |
| [ADR-239](./implemented/ADR-239-link-member-library-sources-to-project-references.yaml)     | Implemented          | Let members link their private Library sources to shared project references.                                    |
| [ADR-240](./implemented/ADR-240-deduplicate-pdf-bytes-across-libraries-and-projects.yaml)   | Implemented          | Store one verified PDF byte object across Libraries and projects.                                               |
| [ADR-238](./implemented/ADR-238-navigate-related-pdfs-from-reader.yaml)                     | Implemented          | Navigate among PDFs connected to the active paper's references from the project reader.                         |
| [ADR-237](./implemented/ADR-237-discover-project-related-pdfs-in-references.yaml)           | Implemented          | Show project-related PDFs through the Research rail's existing evidence and references inventories.             |
| [ADR-236](./implemented/ADR-236-use-dependency-review-for-audit-outages.yaml)               | Implemented          | Use dependency review when npm audit transport retries fail in pull-request CI.                                 |
| [ADR-235](./implemented/ADR-235-stress-test-claims-with-researcher-questions.yaml)          | Implemented          | Question claim reasoning, scope, and exceptions before proposing an ordinary reviewed passage revision.         |
| [ADR-234](./implemented/ADR-234-run-codex-through-the-local-companion.yaml)                 | Implemented          | Run bounded Codex SDK generations through the authenticated local companion without involving the Worker.       |
| [ADR-233](./implemented/ADR-233-adopt-stryker-10-with-a-temporary-score-floor.yaml)         | Implemented          | Adopt Stryker 10 with a measured temporary floor and concise hotspot-oriented reporting.                        |
| [ADR-232](./implemented/ADR-232-adopt-local-ci-canonical-interface.yaml)                    | Implemented          | Use Local CI's canonical package and names for optional container parity while retaining native CI by default.  |
| [ADR-231](./implemented/ADR-231-target-a-compact-agent-skill-baseline.yaml)                 | Implemented          | Target capable agents with compact, retrieval-first skills while retaining Kirjolab-specific guidance.          |
| [ADR-230](./implemented/ADR-230-authenticate-private-corpus-mcp-with-access.yaml)           | Implemented          | Use Access Managed OAuth for private user-scoped MCP clients and reject unmapped service identities.            |
| [ADR-229](./implemented/ADR-229-bound-corpus-library-rpc-queries.yaml)                      | Implemented          | Select bounded corpus artifact pages and records beside the Library storage authority.                          |
| [ADR-228](./implemented/ADR-228-expose-corpus-through-http-and-mcp.yaml)                    | Partially superseded | Use versioned HTTP as the data plane and stateless MCP as a bounded semantic projection.                        |
| [ADR-227](./implemented/ADR-227-extract-research-corpus-service.yaml)                       | Implemented          | Extract a reusable corpus service incrementally over the existing private storage authorities.                  |
| [ADR-226](./implemented/ADR-226-publish-immutable-package-assets.yaml)                      | Implemented          | Pin exact package artifacts in checked manifests and immutable GitHub Release assets.                           |
| [ADR-225](./implemented/ADR-225-use-instrumented-dry-run-for-required-mutation-ci.yaml)     | Implemented          | Keep required GitHub mutation CI as an instrumented compatibility smoke while scoring mutation locally.         |
| [ADR-224](./implemented/ADR-224-override-unused-puppeteer-browser-installer.yaml)           | Implemented          | Replace Puppeteer's unused vulnerable browser installer while retaining the tested Browser Run adapter.         |
| [ADR-223](./implemented/ADR-223-incubate-paper-import-core.yaml)                            | Implemented          | Incubate reviewed paper-import contracts, exact preview identity, provenance, and conformance before packaging. |
| [ADR-222](./implemented/ADR-222-keep-pdf-display-and-annotation-modes-independent.yaml)     | Partially superseded | Project private markup through page-local layers without letting annotation tools change the display mode.      |
| [ADR-221](./implemented/ADR-221-gate-optional-integrations-by-deployment-capability.yaml)   | Implemented          | Derive optional integrations from complete server configuration and expose only boolean browser capabilities.   |
| [ADR-220](./implemented/ADR-220-establish-portable-self-host-boundaries.yaml)               | Implemented          | Add a loopback Compose evaluation profile and begin native portability at a provider-neutral SQLite adapter.    |
| [ADR-219](./implemented/ADR-219-adopt-local-spec-and-tdd-skills.yaml)                       | Implemented          | Convert settled context into local specs and use focused TDD when observable behavior has a stable seam.        |
| [ADR-218](./implemented/ADR-218-adopt-repository-local-wayfinding.yaml)                     | Implemented          | Preserve large, uncertain multi-session discovery in explicit repository-local maps.                            |
| [ADR-217](./implemented/ADR-217-vendor-focused-engineering-quality-skills.yaml)             | Implemented          | Add pinned correctness-review, test-review, and debugging workflows under the canonical local skill root.       |
| [ADR-216](./implemented/ADR-216-bound-pull-request-mutation-ci.yaml)                        | Implemented          | Keep required mutation CI clean while testing only production sources affected by a pull request.               |
| [ADR-215](./implemented/ADR-215-keep-layout-diagnostics-local-and-opt-in.yaml)              | Implemented          | Capture bounded, content-free layout evidence only in an explicitly opted-in local browser session.             |
| [ADR-214](./implemented/ADR-214-read-paired-chapter-notes-in-context.yaml)                  | Implemented          | Read conventionally paired chapter notes in Context while retaining ordinary Markdown file semantics.           |
| [ADR-213](./implemented/ADR-213-protect-main-with-authoritative-ci.yaml)                    | Implemented          | Require pull requests and authoritative GitHub Actions checks before updating main.                             |
| [ADR-212](./implemented/ADR-212-use-cloudflare-mcp-as-platform-knowledge.yaml)              | Implemented          | Use Cloudflare MCP for current platform knowledge while retaining focused skills for adopted capabilities.      |
| [ADR-211](./implemented/ADR-211-clean-only-disposable-local-state.yaml)                     | Implemented          | Clean reproducible local artifacts through a symlink-safe allowlist while preserving application state.         |
| [ADR-210](./implemented/ADR-210-isolate-e2e-artifact-analysis.yaml)                         | Implemented          | Acknowledge artifact-analysis jobs only in disposable E2E state while keeping production execution enabled.     |
| [ADR-209](./implemented/ADR-209-keep-workers-runtime-tests-local.yaml)                      | Implemented          | Disable remote binding sessions in Worker tests while marking production-only AI access explicitly remote.      |
| [ADR-208](./implemented/ADR-208-validate-the-adr-registry.yaml)                             | Implemented          | Validate unique ADR identities, lifecycle metadata, index coverage, and local links in the fast gate.           |
| [ADR-207](./implemented/ADR-207-configure-native-editor-indentation.yaml)                   | Implemented          | Configure browser-local spaces or tabs while preserving the native collaborative editor.                        |
| [ADR-206](./implemented/ADR-206-separate-review-responses-from-comments.yaml)               | Implemented          | Keep portable external-review responses separate from range-bound collaborator comments.                        |
| [ADR-205](./implemented/ADR-205-record-research-questions-in-markdown.yaml)                 | Implemented          | Record structured research questions in a portable conventional Markdown project file.                          |
| [ADR-204](./implemented/ADR-204-use-portable-writing-workflow-files.yaml)                   | Implemented          | Keep author-managed writing workflows canonical in conventional Markdown project files.                         |
| [ADR-203](./implemented/ADR-203-use-revocable-read-only-share-links.yaml)                   | Partially superseded | Use revocable opaque bearer links for read-only project sharing.                                                |
| [ADR-202](./implemented/ADR-202-colocate-bounded-feature-styles.yaml)                       | Implemented          | Keep shared visual contracts in `src/ui/` and colocate bounded feature styles with their client owners.         |
| [ADR-201](./implemented/ADR-201-prioritize-frequent-pdf-tools.yaml)                         | Implemented          | Keep frequent private-PDF tools visible and group display and document actions in labelled secondary menus.     |
| [ADR-200](./implemented/ADR-200-extract-the-pdf-context-session.yaml)                       | Implemented          | Isolate active PDF viewer identity, loading, scroll restoration, and layout access behind a bounded session.    |
| [ADR-199](./implemented/ADR-199-prioritize-workspace-surfaces-on-tablets.yaml)              | Implemented          | Give tablet authoring and PDF context priority over the project rail and keep PDF auxiliary panels as overlays. |
| [ADR-198](./implemented/ADR-198-organize-source-by-capability.yaml)                         | Implemented          | Organize runtime source by capability while retaining explicit platform and integration boundaries.             |
| [ADR-197](./implemented/ADR-197-extract-searchable-pdf-text-server-side.yaml)               | Implemented          | Extract bounded searchable PDF text asynchronously inside the owner-private artifact pipeline.                  |
| [ADR-191](./implemented/ADR-191-adopt-cytoscape-for-citation-graphs.yaml)                   | Implemented          | Use a lazy Cytoscape runtime for interactive citation graphs while retaining accessible DOM authority.          |
| [ADR-190](./implemented/ADR-190-discover-forward-citations-with-semantic-scholar.yaml)      | Implemented          | Discover reviewed DOI-backed forward citations through bounded Semantic Scholar rounds.                         |
| [ADR-189](./implemented/ADR-189-reconcile-library-references-explicitly.yaml)               | Implemented          | Merge only reviewed strong duplicate references inside the owner Library authority.                             |
| [ADR-188](./implemented/ADR-188-report-pdf-reference-quality.yaml)                          | Implemented          | Evaluate PDF reference extraction against a versioned private-data-free corpus.                                 |
| [ADR-187](./implemented/ADR-187-review-pdf-references-server-side.yaml)                     | Implemented          | Revalidate and review parsed PDF references inside the owner Library authority.                                 |
| [ADR-186](./implemented/ADR-186-promote-source-modules-through-evidence-gates.yaml)         | Implemented          | Require independent consumers and explicit ownership before workspace packaging or publication.                 |
| [ADR-185](./implemented/ADR-185-defer-graph-renderer-adoption.yaml)                         | Superseded           | Deferred a graph renderer until ADR-191 committed a second interaction trigger.                                 |
| [ADR-184](./implemented/ADR-184-retain-bounded-latex-converter.yaml)                        | Implemented          | Retain the bounded LaTeX converter after a measured parser spike does not retire enough product policy.         |
| [ADR-183](./implemented/ADR-183-report-deployment-and-shell-diagnostics.yaml)               | Implemented          | Report Worker version metadata together with the browser-shell fingerprint in copyable diagnostics.             |
| [ADR-182](./implemented/ADR-182-retain-native-editor-after-codemirror-spike.yaml)           | Implemented          | Retain the native editor after a measured CodeMirror parity spike leaves cost and input-accessibility gaps.     |
| [ADR-181](./implemented/ADR-181-incubate-pdf-analysis-core.yaml)                            | Implemented          | Incubate normalized PDF highlight and reference mechanics behind one source-local core.                         |
| [ADR-180](./implemented/ADR-180-delegate-artifact-analysis-persistence.yaml)                | Implemented          | Delegate artifact-analysis persistence behind the stable Library Durable Object RPC facade.                     |
| [ADR-179](./implemented/ADR-179-decompose-reference-library-contracts.yaml)                 | Implemented          | Split reference-library contracts by capability behind a compatibility facade.                                  |
| [ADR-178](./implemented/ADR-178-queue-private-artifact-analysis.yaml)                       | Implemented          | Queue independent owner-private highlight and reference analysis for imported PDFs.                             |
| [ADR-177](./implemented/ADR-177-prevent-accidental-ipad-ui-zoom.yaml)                       | Superseded           | Prevent accidental iPad UI zoom; ADR-196 replaces its scalable-viewport policy.                                 |
| [ADR-176](./implemented/ADR-176-rebase-aggregate-mutation-threshold.yaml)                   | Implemented          | Rebase the aggregate mutation floor after delegating the heavily tested Markdown implementation.                |
| [ADR-175](./implemented/ADR-175-delegate-scientific-markdown-to-scholarmark.yaml)           | Implemented          | Delegate scientific Markdown and bounded BibTeX parsing to Scholarmark.                                         |
| [ADR-174](./implemented/ADR-174-report-dependency-costs-reproducibly.yaml)                  | Implemented          | Report production package and browser artifact costs through one read-only diagnostic.                          |
| [ADR-173](./implemented/ADR-173-share-bounded-external-response-reading.yaml)               | Implemented          | Share request-local bounded stream and JSON reading across external providers.                                  |
| [ADR-172](./implemented/ADR-172-use-lit-for-bounded-reactive-components.yaml)               | Implemented          | Use Lit for bounded reactive components while preserving existing application authorities.                      |
| [ADR-171](./implemented/ADR-171-delegate-github-app-signing.yaml)                           | Implemented          | Delegate App JWT signing while keeping installation exchange bounded and request-local.                         |
| [ADR-170](./implemented/ADR-170-use-valibot-at-trust-boundaries.yaml)                       | Implemented          | Use inferred Valibot schemas selectively at bounded trust boundaries.                                           |
| [ADR-169](./implemented/ADR-169-recognize-held-pdf-drawing-shapes.yaml)                     | Implemented          | Recognize bounded held freehand PDF markup as reviewed native shapes.                                           |
| [ADR-168](./implemented/ADR-168-instantiate-from-existing-projects.yaml)                    | Implemented          | Instantiate a new project directly from an authorized existing project's sanitized current structure.           |
| [ADR-156](./implemented/ADR-156-keep-bibtex-at-interoperability-boundaries.yaml)            | Partially superseded | Remove BibTeX from ordinary project UI; ADR-242 adds project-targeted intake at the Library import boundary.    |
| [ADR-155](./implemented/ADR-155-authorize-linked-pdfs-by-project-membership.yaml)           | Implemented          | Grant authenticated project members linked-reference PDF access while excluding public bearer links.            |
| [ADR-154](./implemented/ADR-154-refine-linked-pdf-reference-keys.yaml)                      | Implemented          | Keep PDF-origin keys refinable and propagate generated aliases without overwriting researcher choices.          |
| [ADR-153](./implemented/ADR-153-keep-build-week-media-capture-local.yaml)                   | Implemented          | Keep Build Week media capture manual, isolated, validated, and outside the template and CI baselines.           |
| [ADR-152](./implemented/ADR-152-use-a-capability-scoped-share-editor.yaml)                  | Implemented          | Reuse one editor shell for bearer links without widening server capabilities.                                   |
| [ADR-151](./implemented/ADR-151-model-reviews-as-independent-resources.yaml)                | Implemented          | Model reviews independently and connect them to projects through provenance-bearing many-to-many links.         |
| [ADR-150](./implemented/ADR-150-establish-task-oriented-browser-routes.yaml)                | Partially superseded | Establish task routes; ADR-151 replaces its transitional workspace-qualified review route.                      |
| [ADR-149](./implemented/ADR-149-reanchor-stale-comments-explicitly.yaml)                    | Implemented          | Reanchor stale manuscript comments only through explicit reviewed range replacement.                            |
| [ADR-148](./implemented/ADR-148-prefer-native-local-ci.yaml)                                | Implemented          | Run routine local readiness natively and reserve Agent CI containers for explicit parity checks.                |
| [ADR-147](./implemented/ADR-147-derive-review-outputs-from-evidence.yaml)                   | Implemented          | Derive review outputs and portable packages from pinned evidence.                                               |
| [ADR-146](./implemented/ADR-146-coordinate-project-review-studies.yaml)                     | Superseded           | Originally coordinated each review through one project; ADR-151 replaces that ownership boundary.               |
| [ADR-001](./implemented/ADR-001-use-architecture-decision-records.yaml)                     | Accepted             | Use ADRs to capture significant architectural decisions in this repo.                                           |
| [ADR-002](./implemented/ADR-002-make-architectural-decisions-explicit.yaml)                 | Accepted             | Require explicit ADR updates for lasting architectural decisions.                                               |
| [ADR-003](./implemented/ADR-003-require-spec-updates-and-high-coverage.yaml)                | Accepted             | Treat completed feature work as spec work and gate `src/` code on high unit coverage.                           |
| [ADR-004](./implemented/ADR-004-ship-a-worker-stub.yaml)                                    | Accepted             | Ship a minimal Worker stub so the template is runnable and testable.                                            |
| [ADR-005](./implemented/ADR-005-separate-worker-views-and-api.yaml)                         | Accepted             | Separate the Worker starter into `src/api` and `src/views` for easier evolution.                                |
| [ADR-006](./implemented/ADR-006-adopt-tailwind-for-starter-ui.yaml)                         | Accepted             | Adopt the thesis-journey-tracker Tailwind v4 pipeline for the starter Worker UI.                                |
| [ADR-007](./implemented/ADR-007-avoid-screenshot-tooling-in-the-template.yaml)              | Superseded           | Avoid screenshot capture and screenshot automation in the template baseline.                                    |
| [ADR-008](./implemented/ADR-008-allow-static-readme-screenshots-without-tooling.yaml)       | Superseded           | Allowed committed README screenshots without restoring screenshot tooling or automation.                        |
| [ADR-009](./implemented/ADR-009-split-fast-and-browser-verification.yaml)                   | Accepted             | Split fast and browser verification so checks can fail earlier and CI can cancel stale runs.                    |
| [ADR-010](./implemented/ADR-010-adopt-pnpm-for-package-management.yaml)                     | Superseded           | Use pnpm with a committed lockfile and Corepack-backed CI/local workflows instead of npm.                       |
| [ADR-011](./implemented/ADR-011-upgrade-runtime-baseline-to-node-24.yaml)                   | Accepted             | Move the template runtime baseline from Node 22 to Node 24 LTS.                                                 |
| [ADR-012](./implemented/ADR-012-constrain-local-tooling-to-macos.yaml)                      | Accepted             | Treat macOS as the local tooling baseline and use direct pinned Agent CI scripts.                               |
| [ADR-013](./implemented/ADR-013-return-to-npm-for-agent-ci-compatibility.yaml)              | Accepted             | Return to npm because local Agent CI remains unreliable with pnpm warmed dependency mounts.                     |
| [ADR-014](./implemented/ADR-014-run-the-fast-gate-on-pre-push.yaml)                         | Accepted             | Run the fast quality gate automatically before pushes to catch cheap failures locally.                          |
| [ADR-015](./implemented/ADR-015-relax-npm-version-enforcement.yaml)                         | Implemented          | Keep npm as the required package manager while relaxing exact npm patch enforcement.                            |
| [ADR-016](./implemented/ADR-016-allow-lightweight-local-readme-screenshot-tooling.yaml)     | Superseded           | Allowed a lightweight local script for refreshing the committed README screenshot.                              |
| [ADR-017](./implemented/ADR-017-prune-redundant-package-scripts.yaml)                       | Accepted             | Keep one canonical package script per normal workflow and remove redundant aliases.                             |
| [ADR-018](./implemented/ADR-018-add-capability-kits.yaml)                                   | Accepted             | Add lightweight capability kits for applying specific template practices to existing repos.                     |
| [ADR-019](./implemented/ADR-019-tighten-agent-workflow-guardrails.yaml)                     | Accepted             | Tighten TypeScript, write-target, and readiness-validation guardrails for agent work.                           |
| [ADR-020](./implemented/ADR-020-keep-readme-screenshot-refresh-manual.yaml)                 | Superseded           | Kept README screenshot refresh manual and outside the automated development loop.                               |
| [ADR-021](./implemented/ADR-021-add-accepted-adr-state.yaml)                                | Accepted             | Add an accepted ADR state so implemented means the decision is actually reflected in the repo.                  |
| [ADR-022](./implemented/ADR-022-add-mutation-testing-gate.yaml)                             | Accepted             | Add Stryker mutation testing to the full quality gate and CI workflow.                                          |
| [ADR-023](./implemented/ADR-023-pin-github-actions-to-commit-shas.yaml)                     | Accepted             | Pin GitHub Actions workflow action references to immutable commit SHAs.                                         |
| [ADR-024](./implemented/ADR-024-disallow-inline-client-code-in-worker-views.yaml)           | Implemented          | Reject untyped inline browser code in Worker-rendered HTML through the fast quality gate.                       |
| [ADR-025](./implemented/ADR-025-skip-agent-ci-for-docs-only-changes.yaml)                   | Implemented          | Allow documentation-only changes to skip local Agent CI when executable behavior is unchanged.                  |
| [ADR-026](./implemented/ADR-026-run-affected-guardrails-when-possible.yaml)                 | Implemented          | Run affected-file guardrails during iteration and pre-push when checks can be scoped safely.                    |
| [ADR-027](./implemented/ADR-027-lock-local-agent-ci-installs.yaml)                          | Superseded           | Allow parallel local Agent CI jobs with a locked warm dependency install.                                       |
| [ADR-028](./implemented/ADR-028-use-incremental-local-mutation-gate.yaml)                   | Implemented          | Use incremental Stryker runs in the local quality gate while GitHub CI runs full mutation.                      |
| [ADR-029](./implemented/ADR-029-use-relative-stryker-concurrency.yaml)                      | Implemented          | Use percentage-based Stryker worker concurrency instead of a fixed worker count.                                |
| [ADR-030](./implemented/ADR-030-reserve-full-mutation-ci-for-github.yaml)                   | Implemented          | Reserve the full mutation workflow job for GitHub and skip it in local Agent CI.                                |
| [ADR-031](./implemented/ADR-031-use-agent-ci-warm-cache-serialization.yaml)                 | Implemented          | Use Agent CI warm-cache serialization instead of a repo-local install lock.                                     |
| [ADR-032](./implemented/ADR-032-add-template-update-packs.yaml)                             | Implemented          | Add plain-file update packs for syncing reusable template maintenance downstream.                               |
| [ADR-033](./implemented/ADR-033-add-advisory-fallow-diagnostics.yaml)                       | Implemented          | Add advisory Fallow diagnostics for readability, health, duplication, and cleanup evidence.                     |
| [ADR-034](./implemented/ADR-034-adopt-typescript-7-typechecking.yaml)                       | Implemented          | Typecheck the project with the TypeScript 7 preview while preserving the current build compiler.                |
| [ADR-035](./implemented/ADR-035-keep-markdown-canonical.yaml)                               | Implemented          | Keep portable Markdown canonical and derive semantic, preview, and index representations.                       |
| [ADR-036](./implemented/ADR-036-model-scholarly-work-as-hypermedia.yaml)                    | Implemented          | Model writing and working-memory entities as stable, typed hypermedia resources.                                |
| [ADR-037](./implemented/ADR-037-synchronize-text-and-materialize-markdown.yaml)             | Implemented          | Synchronize text, ephemeral selections, durable comments, and recoverable Markdown.                             |
| [ADR-038](./implemented/ADR-038-store-pdf-annotations-separately.yaml)                      | Implemented          | Preserve PDFs and store annotations separately with geometric and textual selectors.                            |
| [ADR-039](./implemented/ADR-039-require-reviewable-model-operations.yaml)                   | Partially superseded | Route local-capable model work through provenance-aware candidate review and apply.                             |
| [ADR-040](./implemented/ADR-040-use-durable-objects-and-r2-for-vertical-slice.yaml)         | Implemented          | Use Yjs and per-document Durable Objects for collaboration, with R2 for immutable PDFs.                         |
| [ADR-041](./implemented/ADR-041-render-pdfs-with-pdfjs.yaml)                                | Partially superseded | Render one selectable PDF page with PDF.js and store normalized external highlight geometry.                    |
| [ADR-042](./implemented/ADR-042-use-per-owner-workspace-catalogs.yaml)                      | Partially superseded | Discover isolated document rooms through a separate SQLite catalog per owner identity.                          |
| [ADR-043](./implemented/ADR-043-use-cloudflare-access-and-memberships.yaml)                 | Implemented          | Verify Cloudflare Access JWTs and authorize document access through owner/member roles.                         |
| [ADR-044](./implemented/ADR-044-model-publications-separately-from-bibtex.yaml)             | Implemented          | Keep BibTeX canonical while materializing stable publications and explicit DOI enrichment.                      |
| [ADR-045](./implemented/ADR-045-use-satteri-for-scientific-markdown.yaml)                   | Superseded           | Previously parsed scientific Markdown with Satteri in an isolated browser WASM runtime.                         |
| [ADR-046](./implemented/ADR-046-derive-bounded-knowledge-navigation.yaml)                   | Partially superseded | Derive bounded search and typed navigation projections from authorized workspace state.                         |
| [ADR-047](./implemented/ADR-047-model-evidence-backed-claims.yaml)                          | Implemented          | Store claims and their evidence and manuscript usage as explicit typed resources.                               |
| [ADR-048](./implemented/ADR-048-secure-browser-collaboration-boundary.yaml)                 | Implemented          | Sanitize preview output and validate same-origin, bounded collaboration traffic.                                |
| [ADR-049](./implemented/ADR-049-acknowledge-server-led-yjs-synchronization.yaml)            | Implemented          | Synchronize from server state and acknowledge durable, idempotent Yjs updates.                                  |
| [ADR-050](./implemented/ADR-050-use-durable-manuscript-anchors.yaml)                        | Partially superseded | Resolve manuscript links through versioned Yjs positions; ADR-056 replaces its model-candidate scope.           |
| [ADR-051](./implemented/ADR-051-reconcile-bibtex-and-version-sqlite-migrations.yaml)        | Implemented          | Reconcile every canonical BibTeX change and version per-object SQLite evolution.                                |
| [ADR-052](./implemented/ADR-052-test-durable-objects-in-workers-runtime.yaml)               | Implemented          | Verify migrations, transactions, and eviction in an isolated real Workers runtime.                              |
| [ADR-053](./implemented/ADR-053-use-a-tabbed-research-context-pane.yaml)                    | Implemented          | Keep authoring beside a tabbed preview and resource-keyed research context.                                     |
| [ADR-054](./implemented/ADR-054-model-publication-pdf-associations-explicitly.yaml)         | Implemented          | Link publications and local PDF artifacts only through explicit durable relationships.                          |
| [ADR-055](./implemented/ADR-055-use-reviewed-doi-intake-for-pdfs.yaml)                      | Implemented          | Identify an imported PDF through reviewed, atomic, DOI-backed publication intake.                               |
| [ADR-056](./implemented/ADR-056-persist-grounded-passage-revisions.yaml)                    | Implemented          | Persist typed evidence and targeted replacements for grounded passage revisions.                                |
| [ADR-057](./implemented/ADR-057-compose-projects-from-main.yaml)                            | Partially superseded | Compose one project from root `main.md` through bounded, source-mapped transclusion.                            |
| [ADR-058](./implemented/ADR-058-use-a-shared-reference-library.yaml)                        | Implemented          | Make a user-scoped reference library authoritative and derive project bibliography snapshots.                   |
| [ADR-059](./implemented/ADR-059-separate-private-research-from-projects.yaml)               | Implemented          | Keep personal research private by default and share pinned snapshots into projects explicitly.                  |
| [ADR-060](./implemented/ADR-060-capture-versioned-web-sources.yaml)                         | Partially superseded | Preserve timestamped web-source snapshots for reproducible citations and evidence.                              |
| [ADR-061](./implemented/ADR-061-preserve-project-revisions-and-milestones.yaml)             | Implemented          | Keep atomic project revisions, immutable milestones, non-destructive restore, and diffs.                        |
| [ADR-062](./implemented/ADR-062-use-one-source-mapped-export-pipeline.yaml)                 | Implemented          | Derive publication targets and statistics from one pinned, source-mapped export intermediate.                   |
| [ADR-063](./implemented/ADR-063-model-citation-assertions-with-provenance.yaml)             | Implemented          | Represent library citation relationships as bounded provenance-bearing assertions.                              |
| [ADR-064](./implemented/ADR-064-model-editable-highlights-as-strokes.yaml)                  | Implemented          | Auto-save grouped PDF highlight strokes with additive painting, undo, erasing, and guarded deletion.            |
| [ADR-065](./implemented/ADR-065-render-project-publication-profiles.yaml)                   | Implemented          | Keep citation style and locale as versioned project rendering settings shared by preview and export.            |
| [ADR-066](./implemented/ADR-066-filter-private-reference-library-locally.yaml)              | Implemented          | Combine private research facets as an ephemeral local projection over the authorized library snapshot.          |
| [ADR-067](./implemented/ADR-067-adjust-highlight-strokes-nondestructively.yaml)             | Implemented          | Correct touch-selected quotation and normalized geometry without replacing evidence identity or source PDFs.    |
| [ADR-068](./implemented/ADR-068-use-bounded-submission-templates.yaml)                      | Implemented          | Resolve common submission targets to pinned safe layout presets shared by LaTeX and direct PDF exports.         |
| [ADR-069](./implemented/ADR-069-use-csl-json-and-bounded-library-archives.yaml)             | Implemented          | Exchange Zotero-compatible CSL JSON and bounded metadata-only private-library archives.                         |
| [ADR-070](./implemented/ADR-070-remove-the-readme-screenshot.yaml)                          | Partially superseded | Prefer no README screenshot; ADR-153 narrows its broader screenshot-tooling prohibition.                        |
| [ADR-071](./implemented/ADR-071-host-reference-library-in-context.yaml)                     | Implemented          | Keep the private reference library in a permanent Context tab instead of a modal.                               |
| [ADR-072](./implemented/ADR-072-report-local-ci-progress.yaml)                              | Implemented          | Format Agent CI events and heartbeat long-running local validation without changing workflow semantics.         |
| [ADR-073](./implemented/ADR-073-host-writing-assistant-in-context.yaml)                     | Implemented          | Keep Writing assistant in a permanent Context tab instead of a full-width drawer.                               |
| [ADR-074](./implemented/ADR-074-host-comments-in-left-rail.yaml)                            | Implemented          | Keep manuscript comments in a dedicated left-rail mode instead of the editor column.                            |
| [ADR-075](./implemented/ADR-075-host-derived-bibliography-in-files-rail.yaml)               | Implemented          | Keep derived project BibTeX as collapsed secondary context in the Files rail.                                   |
| [ADR-076](./implemented/ADR-076-assign-immutable-reference-keys.yaml)                       | Partially superseded | Assign memorable keys and create editable library drafts directly from PDF uploads.                             |
| [ADR-077](./implemented/ADR-077-layer-markdown-editor-highlighting.yaml)                    | Implemented          | Layer derived Markdown highlighting behind the native collaborative textarea.                                   |
| [ADR-078](./implemented/ADR-078-add-bounded-vim-textarea-keymap.yaml)                       | Implemented          | Add an opt-in bounded Vim keymap over the native collaborative textarea.                                        |
| [ADR-079](./implemented/ADR-079-review-bounded-pdf-metadata.yaml)                           | Partially superseded | Extract bounded PDF metadata as ephemeral browser suggestions and apply only explicitly reviewed fields.        |
| [ADR-080](./implemented/ADR-080-review-library-crossref-metadata.yaml)                      | Partially superseded | Preview and selectively accept refetched Crossref metadata for DOI-backed private-library records.              |
| [ADR-081](./implemented/ADR-081-read-private-library-pdfs-in-context.yaml)                  | Partially superseded | Open owner-private library PDFs in kind-qualified context tabs with local reading position.                     |
| [ADR-082](./implemented/ADR-082-capture-private-library-pdf-highlights.yaml)                | Implemented          | Capture explicit page-and-quote highlights while reading an owner-private library PDF.                          |
| [ADR-083](./implemented/ADR-083-finalize-provisional-reference-keys.yaml)                   | Implemented          | Improve private PDF keys until their first project link permanently finalizes them.                             |
| [ADR-084](./implemented/ADR-084-separate-source-capture-from-refinement.yaml)               | Implemented          | Keep initial PDF and website collection separate from later metadata refinement.                                |
| [ADR-085](./implemented/ADR-085-unify-reviewed-metadata-refinement.yaml)                    | Partially superseded | Unify local PDF hints, bounded provider matching, and selective acceptance in one refinement flow.              |
| [ADR-086](./implemented/ADR-086-coordinate-batch-pdf-intake-in-browser.yaml)                | Implemented          | Coordinate bounded sequential PDF intake and retry state in the browser.                                        |
| [ADR-087](./implemented/ADR-087-reconcile-exact-pdf-duplicates.yaml)                        | Implemented          | Resolve exact owner-library PDF repeats to their canonical source and remove redundant stored bytes.            |
| [ADR-088](./implemented/ADR-088-project-structured-publication-markdown.yaml)               | Implemented          | Project bounded tables and footnotes once for deterministic LaTeX and PDF publication exports.                  |
| [ADR-089](./implemented/ADR-089-require-a-fail-closed-production-release.yaml)              | Implemented          | Require production identity, hostname, dry-run, smoke, version, and rollback evidence.                          |
| [ADR-090](./implemented/ADR-090-combine-pitr-with-change-aware-r2-backups.yaml)             | Partially superseded | Combine 30-day Durable Object PITR with change-aware logical and binary R2 backups.                             |
| [ADR-091](./implemented/ADR-091-use-system-aware-token-themes.yaml)                         | Implemented          | Use semantic light/dark tokens with a browser-local system-aware preference.                                    |
| [ADR-092](./implemented/ADR-092-prewarm-agent-ci-dependencies-explicitly.yaml)              | Implemented          | Prewarm dependencies once and give parallel local CI jobs isolated writable views.                              |
| [ADR-093](./implemented/ADR-093-scope-prettier-to-owned-files.yaml)                         | Implemented          | Keep duplicated and vendored skill references outside the Prettier ownership boundary.                          |
| [ADR-094](./implemented/ADR-094-cache-prettier-checks-by-content.yaml)                      | Implemented          | Cache successful Prettier checks by file content under ignored local state.                                     |
| [ADR-095](./implemented/ADR-095-decouple-public-share-locators.yaml)                        | Implemented          | Route public shares through opaque locators instead of requiring globally unique workspace ids.                 |
| [ADR-096](./implemented/ADR-096-recover-and-scope-share-links.yaml)                         | Partially superseded | Recover and scope share links through explicit project access boundaries.                                       |
| [ADR-097](./implemented/ADR-097-model-routine-rpc-failures-as-results.yaml)                 | Implemented          | Model routine Durable Object RPC failures as typed results instead of exceptions.                               |
| [ADR-098](./implemented/ADR-098-ignore-static-mutants-locally.yaml)                         | Implemented          | Ignore costly static mutants locally while retaining them in clean GitHub mutation runs.                        |
| [ADR-099](./implemented/ADR-099-persist-project-folders-and-atomic-tree-moves.yaml)         | Implemented          | Persist empty folders and move project subtrees with atomic include rewrites.                                   |
| [ADR-100](./implemented/ADR-100-order-reviewed-scholarly-metadata-providers.yaml)           | Partially superseded | Try reviewed OpenAlex discovery first and retain Crossref, DataCite, and Semantic Scholar coverage.             |
| [ADR-101](./implemented/ADR-101-split-browser-runtimes.yaml)                                | Partially superseded | Minify the app and lazy-load PDF.js; ADR-102 replaces its Satteri runtime decision.                             |
| [ADR-102](./implemented/ADR-102-use-javascript-for-live-markdown-preview.yaml)              | Implemented          | Replace Satteri WASM with a local unified/remark preview runtime.                                               |
| [ADR-103](./implemented/ADR-103-compose-metadata-from-several-providers.yaml)               | Implemented          | Choose each metadata field from one of several same-work providers and apply the review atomically.             |
| [ADR-104](./implemented/ADR-104-place-bibliographies-with-a-markdown-directive.yaml)        | Implemented          | Place derived bibliographies through a portable bounded Markdown directive.                                     |
| [ADR-105](./implemented/ADR-105-keep-pdf-markup-private-and-page-anchored.yaml)             | Implemented          | Keep PDF markup private, page-anchored, and separate from immutable source files.                               |
| [ADR-106](./implemented/ADR-106-persist-offline-manuscript-edits.yaml)                      | Implemented          | Persist offline manuscript edits locally until collaboration can reconcile them.                                |
| [ADR-107](./implemented/ADR-107-open-library-without-a-project.yaml)                        | Implemented          | Bootstrap the private Library at `/library` without opening or creating a project.                              |
| [ADR-108](./implemented/ADR-108-host-project-map-as-authoring-mode.yaml)                    | Implemented          | Move project search and graph navigation from Research into a peer authoring Map mode.                          |
| [ADR-109](./implemented/ADR-109-draft-reviewed-evidence-backed-claims.yaml)                 | Implemented          | Draft reviewable claims from selected annotation evidence through the local model boundary.                     |
| [ADR-110](./implemented/ADR-110-make-private-pdf-reading-routable-and-geometric.yaml)       | Implemented          | Make private PDF navigation routable and preserve geometric highlights and tablet gestures.                     |
| [ADR-111](./implemented/ADR-111-store-project-images-as-assets.yaml)                        | Partially superseded | Store bounded project images in R2 with durable paths, preview resolution, backups, and source export.          |
| [ADR-112](./implemented/ADR-112-store-sanitized-project-templates.yaml)                     | Implemented          | Store built-in and owner-created templates as independent sanitized project seeds.                              |
| [ADR-113](./implemented/ADR-113-follow-preview-file-selection.yaml)                         | Implemented          | Show the selected supporting Markdown file in isolation while preserving `main.md` publication.                 |
| [ADR-114](./implemented/ADR-114-accept-inert-svg-project-images.yaml)                       | Implemented          | Accept a constrained SVG subset and serve it with an image-specific sandbox boundary.                           |
| [ADR-115](./implemented/ADR-115-discover-and-constrain-local-models.yaml)                   | Implemented          | Discover live local models, expose reasoning effort, and constrain writing outputs with task schemas.           |
| [ADR-116](./implemented/ADR-116-project-reconstructible-ui-state-into-workspace-urls.yaml)  | Implemented          | Project reconstructible browser UI state into canonical workspace URLs.                                         |
| [ADR-117](./implemented/ADR-117-scope-dotenv-loading-to-the-model-companion.yaml)           | Implemented          | Scope dotenv loading to the loopback model companion and keep Worker secrets separate.                          |
| [ADR-118](./implemented/ADR-118-render-the-remembered-editor-target.yaml)                   | Implemented          | Keep the manuscript caret or selection visible after editor focus moves.                                        |
| [ADR-119](./implemented/ADR-119-model-writing-as-typed-contextual-operations.yaml)          | Implemented          | Define assistant capabilities and deterministic caret-based targets through one typed registry.                 |
| [ADR-120](./implemented/ADR-120-extend-private-pdf-annotations-in-place.yaml)               | Implemented          | Extend private PDF annotations in place while preserving stable evidence identity.                              |
| [ADR-121](./implemented/ADR-121-keep-the-editor-toolbar-to-one-row.yaml)                    | Implemented          | Keep frequent editor controls on one stable toolbar row.                                                        |
| [ADR-122](./implemented/ADR-122-separate-pdf-selection-from-creation.yaml)                  | Implemented          | Separate transient PDF selection from persisted annotation creation.                                            |
| [ADR-123](./implemented/ADR-123-centralize-browser-local-preferences.yaml)                  | Implemented          | Centralize browser-local preferences behind one typed settings authority.                                       |
| [ADR-124](./implemented/ADR-124-host-private-pdf-tools-in-the-left-rail.yaml)               | Implemented          | Keep private PDF tools in a left icon rail and reveal editing controls only in a transient inspector.           |
| [ADR-125](./implemented/ADR-125-turn-pdf-pages-with-trackpad-gestures.yaml)                 | Implemented          | Turn unzoomed PDF pages with bounded horizontal trackpad gestures while preserving scroll and pan.              |
| [ADR-126](./implemented/ADR-126-buffer-pdf-zoom-rendering.yaml)                             | Partially superseded | Keep the committed PDF frame visible while debouncing and buffering zoom renders offscreen.                     |
| [ADR-127](./implemented/ADR-127-integrate-library-context-into-the-header.yaml)             | Implemented          | Integrate standalone Library tabs and PDF actions into the global header while retaining workspace locality.    |
| [ADR-128](./implemented/ADR-128-adopt-xstate-for-bounded-ui-workflows.yaml)                 | Implemented          | Use XState for bounded event-driven browser workflows rather than as a global application store.                |
| [ADR-129](./implemented/ADR-129-codify-a-thin-internal-design-system.yaml)                  | Implemented          | Codify foundations, primitives, state contracts, and typed icons without a component framework.                 |
| [ADR-130](./implemented/ADR-130-emit-quality-gate-progress.yaml)                            | Implemented          | Report full-gate phase transitions and heartbeats without changing its fail-fast sequence.                      |
| [ADR-131](./implemented/ADR-131-navigate-citations-by-page-locator.yaml)                    | Implemented          | Insert page locators from project PDFs and use them for unambiguous citation navigation.                        |
| [ADR-132](./implemented/ADR-132-synchronize-projects-with-github.yaml)                      | Implemented          | Manually synchronize bounded GitHub subtrees through previewed pulls and reviewed direct publishes.             |
| [ADR-133](./implemented/ADR-133-resolve-optional-project-entry-files.yaml)                  | Implemented          | Resolve an omitted project entry to `main.md` or the first Markdown path, then persist its identity.            |
| [ADR-134](./implemented/ADR-134-keep-mutation-explicit.yaml)                                | Implemented          | Keep mutation testing explicit locally while retaining the full GitHub mutation job.                            |
| [ADR-135](./implemented/ADR-135-add-inert-markdown-comment-blocks.yaml)                     | Implemented          | Preserve portable block comments while excluding them from every derived manuscript surface.                    |
| [ADR-136](./implemented/ADR-136-federate-library-reference-discovery.yaml)                  | Implemented          | Search several scholarly metadata providers and merge reviewable results without mutating the library.          |
| [ADR-137](./implemented/ADR-137-identify-discovered-works-across-providers.yaml)            | Implemented          | Reconcile federated discovery results through transitive scholarly identifiers before presenting them.          |
| [ADR-138](./implemented/ADR-138-accept-snowball-candidates-atomically.yaml)                 | Implemented          | Verify and atomically accept a backward-snowball candidate with its extracted citation assertion.               |
| [ADR-139](./implemented/ADR-139-map-preview-elements-through-composition-source-spans.yaml) | Implemented          | Map rendered Preview elements back through composition source spans without making DOM offsets authoritative.   |
| [ADR-140](./implemented/ADR-140-derive-phrasing-guidance-from-licensed-papers.yaml)         | Implemented          | Derive reviewed scholarly phrasing guidance from independently licensed paper corpora.                          |
| [ADR-141](./implemented/ADR-141-import-latex-as-reviewed-markdown.yaml)                     | Implemented          | Convert bounded LaTeX archives on the server into reviewed canonical Markdown projects.                         |
| [ADR-142](./implemented/ADR-142-preserve-tikz-until-isolated-rendering.yaml)                | Partially superseded | Preserve unsupported TikZ source until a separately approved isolated renderer exists.                          |
| [ADR-143](./implemented/ADR-143-fingerprint-browser-shell-assets.yaml)                      | Implemented          | Fingerprint immutable browser-shell assets and derive offline cache generations from emitted content.           |
| [ADR-145](./implemented/ADR-145-add-experimental-native-figures.yaml)                       | Implemented          | Add a bounded native figure syntax with deterministic sanitized preview rendering.                              |
| [ADR-157](./implemented/ADR-157-project-metadata-suggestions-into-the-editor.yaml)          | Implemented          | Project reviewed PDF and provider suggestions beneath the corresponding metadata inputs.                        |
| [ADR-158](./implemented/ADR-158-cache-metadata-previews-in-library-memory.yaml)             | Implemented          | Reuse bounded metadata previews briefly in owner-scoped server memory while preserving acceptance refetch.      |
| [ADR-159](./implemented/ADR-159-render-pdf-links-in-the-active-page.yaml)                   | Implemented          | Render standard PDF links without adopting the complete PDF.js viewer application.                              |
| [ADR-160](./implemented/ADR-160-resize-the-desktop-project-rail.yaml)                       | Implemented          | Persist bounded desktop project-rail resizing without disturbing tablet layout ownership.                       |
| [ADR-161](./implemented/ADR-161-filter-and-quick-open-project-files.yaml)                   | Implemented          | Filter and quick-open project files through bounded browser-local navigation state.                             |
| [ADR-162](./implemented/ADR-162-run-deep-quality-checks-before-push.yaml)                   | Implemented          | Run affected Fallow and targeted mutation checks before pushes without expanding routine local CI.              |
| [ADR-163](./implemented/ADR-163-separate-review-export-formatters.yaml)                     | Implemented          | Separate review export formats behind a stable facade and one revision-pinned authority.                        |
| [ADR-164](./implemented/ADR-164-separate-owner-backup-contracts.yaml)                       | Implemented          | Separate owner-backup schemas, deterministic projection, and compatibility validation behind one facade.        |
| [ADR-165](./implemented/ADR-165-separate-github-integration-phases.yaml)                    | Implemented          | Separate GitHub import, workspace synchronization, and shared transport/error contracts.                        |
| [ADR-166](./implemented/ADR-166-separate-browser-binders-from-mutation-contracts.yaml)      | Implemented          | Keep pure browser-feature contracts in mutation scope while Playwright covers runtime binders.                  |
| [ADR-167](./implemented/ADR-167-turn-zoomed-pdf-pages-at-horizontal-edges.yaml)             | Implemented          | Turn zoomed PDF pages from their horizontal edges while preserving interior panning.                            |
| [ADR-192](./implemented/ADR-192-bulk-accept-snowball-candidates.yaml)                       | Implemented          | Accept a bounded reviewed citation-expansion batch in one owner-library transaction.                            |
| [ADR-193](./implemented/ADR-193-persist-citation-research-queue.yaml)                       | Implemented          | Persist a bounded explore-next queue with citation seed and direction provenance.                               |
| [ADR-194](./implemented/ADR-194-report-live-citation-provider-coverage.yaml)                | Implemented          | Report live advisory citation-provider coverage through production bounded adapters.                            |
| [ADR-195](./implemented/ADR-195-resolve-open-access-pdfs.yaml)                              | Implemented          | Resolve and explicitly import open-access PDFs without accepting arbitrary browser URLs.                        |
| [ADR-196](./implemented/ADR-196-lock-ipad-viewport-and-align-editor-layers.yaml)            | Implemented          | Lock browser viewport zoom and keep layered editor typography aligned on coarse-pointer Safari.                 |

## Rules with test evidence

<!-- adr-rules:start -->

### `active-file-preview`

Current decision [ADR-113](implemented/ADR-113-follow-preview-file-selection.yaml) · [Verification](../../src/client/preview/workspace-preview.test.ts)

- What does Preview render for a supporting Markdown file? — Render the active supporting file without expanding includes. For the project's entry file, render the composed manuscript with its source map.

History [ADR-113](implemented/ADR-113-follow-preview-file-selection.yaml)

### `active-read-only-share-links`

Current decision [ADR-203](implemented/ADR-203-use-revocable-read-only-share-links.yaml) · [Verification](../../src/durable-objects/supporting-objects.workers.test.ts)

- How many read-only bearer links can one project keep active? — Keep at most one active read-only link per project. Replacing the link invalidates its predecessor, and revocation disables the current link.

History [ADR-203](implemented/ADR-203-use-revocable-read-only-share-links.yaml)

### `adr-registry-validation`

Current decision [ADR-257](implemented/ADR-257-store-canonical-yaml-decisions.yaml) · [Verification](../../scripts/check-adr-registry.test.mjs)

- What errors must the ADR registry check catch before an architectural decision lands? — Match the YAML ID to its filename. Validate lifecycle metadata, dates, index entries, related decisions and local ADR links. The fast and affected checks reject duplicate IDs and Markdown records.

History [ADR-208](implemented/ADR-208-validate-the-adr-registry.yaml) → [ADR-257](implemented/ADR-257-store-canonical-yaml-decisions.yaml)

### `aggregate-mutation-floor`

Current decision [ADR-233](implemented/ADR-233-adopt-stryker-10-with-a-temporary-score-floor.yaml) · [Verification](../../scripts/run-ci-mutation.test.mjs)

- What aggregate mutation score must an explicit full audit meet? — Under Stryker 10, the temporary blocking floor is 63%, with reporting bands at 80% and 90%. The measured full audit scored 63.15%. A further reduction requires another measured result and ADR.

History [ADR-176](implemented/ADR-176-rebase-aggregate-mutation-threshold.yaml) → [ADR-233](implemented/ADR-233-adopt-stryker-10-with-a-temporary-score-floor.yaml)

### `analysis-persistence-owner`

Current decision [ADR-180](implemented/ADR-180-delegate-artifact-analysis-persistence.yaml) · [Verification](../../src/durable-objects/reference-library.workers.test.ts)

- Which object owns the artifact-analysis RPC and which component persists transitions? — ReferenceLibrary retains its RPC and migration boundary. Its adjacent SQL-only ArtifactAnalysisService validates results and maps the persisted lifecycle rows.

History [ADR-180](implemented/ADR-180-delegate-artifact-analysis-persistence.yaml)

### `anonymous-pdf-review`

Current decision [ADR-251](implemented/ADR-251-rewrite-anonymous-pdf-reviews.yaml) · [Verification](../../src/api/anonymous-review-pdf.test.ts)

- What can a recipient learn from an anonymous PDF review export? — Rewrite annotation authors to Reviewer, remove identifying metadata and private editor fields, prune unreachable objects and validate the freshly written PDF before download. Visible words, including identifying text, remain for the researcher to review.

History [ADR-251](implemented/ADR-251-rewrite-anonymous-pdf-reviews.yaml)

### `artifact-analysis-publication`

Current decision [ADR-178](implemented/ADR-178-queue-private-artifact-analysis.yaml) · [src/artifact-analysis.workers.test.ts](../../src/artifact-analysis.workers.test.ts) · [src/durable-objects/reference-library.workers.test.ts](../../src/durable-objects/reference-library.workers.test.ts)

- What prevents concurrent analysis starts or a failed Queue send from losing an uploaded PDF's job? — Reserve a fingerprint-qualified generation and its outbox row in the owner Library transaction. Send immediately, clear only confirmed rows, and have the alarm retry outstanding deliveries.

History [ADR-178](implemented/ADR-178-queue-private-artifact-analysis.yaml)

### `backup-contract-modules`

Current decision [ADR-164](implemented/ADR-164-separate-owner-backup-contracts.yaml) · [Verification](../../src/domain/backup/backups.test.ts)

- Where do consumers obtain canonical owner backup digests, keys, and validation contracts? — Use the backups facade. Projection owns deterministic serialization, digests, and binary keys. Bounded version-aware validation and schema types have separate modules.

History [ADR-164](implemented/ADR-164-separate-owner-backup-contracts.yaml)

### `batch-pdf-intake`

Current decision [ADR-086](implemented/ADR-086-coordinate-batch-pdf-intake-in-browser.yaml) · [Verification](../../src/client/pdf/pdf-upload-queue.test.ts)

- How does Library process a batch in which one PDF upload fails? — Upload at most 20 PDFs sequentially in selection order. Keep successful uploads and allow an explicit retry of the failed files still in page memory.

History [ADR-086](implemented/ADR-086-coordinate-batch-pdf-intake-in-browser.yaml)

### `bearer-url-recovery`

Current decision [ADR-096](implemented/ADR-096-recover-and-scope-share-links.yaml) · [Verification](../../src/durable-objects/supporting-objects.workers.test.ts)

- Can the owner retrieve an existing project share URL after it was issued? — Return a reconstructed URL from a no-store owner status response. Legacy hash-only links remain usable and need one replacement before their URL can be retrieved.

History [ADR-203](implemented/ADR-203-use-revocable-read-only-share-links.yaml) → [ADR-096](implemented/ADR-096-recover-and-scope-share-links.yaml)

### `bibliographic-authority`

Current decision [ADR-058](implemented/ADR-058-use-a-shared-reference-library.yaml) · [src/durable-objects/reference-library.workers.test.ts](../../src/durable-objects/reference-library.workers.test.ts) · [src/durable-objects/document-room.workers.test.ts](../../src/durable-objects/document-room.workers.test.ts)

- Which representation owns working bibliographic metadata? — The user-scoped library owns reference identity and field provenance. Projects keep local citation aliases and snapshots, and derive BibTeX for interchange.

History [ADR-044](implemented/ADR-044-model-publications-separately-from-bibtex.yaml) → [ADR-058](implemented/ADR-058-use-a-shared-reference-library.yaml)

### `bibliography-files-rail`

Current decision [ADR-156](implemented/ADR-156-keep-bibtex-at-interoperability-boundaries.yaml) · [src/views/home.test.ts](../../src/views/home.test.ts) · [src/domain/publication/export-pipeline.test.ts](../../src/domain/publication/export-pipeline.test.ts)

- Can an author inspect the derived project BibTeX document in the Files rail? — Keep raw BibTeX out of ordinary authoring navigation. Make the cited bibliography available through explicit interoperability exports.

History [ADR-075](implemented/ADR-075-host-derived-bibliography-in-files-rail.yaml) → [ADR-156](implemented/ADR-156-keep-bibtex-at-interoperability-boundaries.yaml)

### `bibliography-placement`

Current decision [ADR-104](implemented/ADR-104-place-bibliographies-with-a-markdown-directive.yaml) · [Verification](../../src/domain/publication/export-pipeline.test.ts)

- How can an author place a citation-scoped bibliography in the manuscript? — Insert ::bibliography\[\] at the desired location and use an ordinary Markdown heading if needed. LaTeX retains its end-of-document fallback for manuscripts with citations and no marker.

History [ADR-104](implemented/ADR-104-place-bibliographies-with-a-markdown-directive.yaml)

### `browser-state-machines`

Current decision [ADR-128](implemented/ADR-128-adopt-xstate-for-bounded-ui-workflows.yaml) · [src/client/library/metadata-refinement-machine.test.ts](../../src/client/library/metadata-refinement-machine.test.ts) · [src/client/assistant/assistant-workflow-machine.test.ts](../../src/client/assistant/assistant-workflow-machine.test.ts)

- Which browser workflow state belongs in XState actors? — Use separate actors for bounded workflows with asynchronous or mutually exclusive transitions. Keep DOM nodes, stored resources, network operations, and Yjs data in their existing owners.

History [ADR-128](implemented/ADR-128-adopt-xstate-for-bounded-ui-workflows.yaml)

### `browser-test-command`

Current decision [ADR-017](implemented/ADR-017-prune-redundant-package-scripts.yaml) · [Verification](../../scripts/run-quality-gate.test.mjs)

- Which package command runs the browser tests used by the full gate and CI? — Use npm run e2e as the single browser-test command used by the full gate and CI.

History [ADR-017](implemented/ADR-017-prune-redundant-package-scripts.yaml)

### `build-week-media`

Current decision [ADR-153](implemented/ADR-153-keep-build-week-media-capture-local.yaml) · [Verification](../../scripts/capture-build-week-media.test.mjs)

- How may Build Week screenshots and upload media be captured? — Run the manual local media command against an isolated loopback browser context and temporary synthetic data. Stage and validate the complete output before replacing the ignored upload directory.

History [ADR-153](implemented/ADR-153-keep-build-week-media-capture-local.yaml)

### `canonical-manuscript`

Current decision [ADR-035](implemented/ADR-035-keep-markdown-canonical.yaml) · [src/domain/manuscript/markdown.test.ts](../../src/domain/manuscript/markdown.test.ts) · [src/client/preview/workspace-preview.test.ts](../../src/client/preview/workspace-preview.test.ts) · [src/domain/knowledge.test.ts](../../src/domain/knowledge.test.ts)

- Which representation is authoritative when source, preview, and derived indexes differ? — Keep authored Markdown as the canonical manuscript. Rebuild parsed trees, previews, and indexes from source.

History [ADR-035](implemented/ADR-035-keep-markdown-canonical.yaml)

### `canonical-writing-workflows`

Current decision [ADR-204](implemented/ADR-204-use-portable-writing-workflow-files.yaml) · [Verification](../../src/client/editor/writing-workflow-panel.test.ts)

- Where does author-managed writing workflow data live? — Use uniquely named Markdown project files as the canonical records. Guide views may create, open or derive bounded summaries from them.

History [ADR-204](implemented/ADR-204-use-portable-writing-workflow-files.yaml)

### `chapter-companion-notes`

Current decision [ADR-214](implemented/ADR-214-read-paired-chapter-notes-in-context.yaml) · [Verification](../../src/client/context/chapter-notes-panel.test.ts)

- How does Context find notes for a manuscript chapter? — For an eligible chapter.md, look for chapter.notes.md in the same folder and resolve it to a stable project-file ID. A notes file does not derive another companion. Moving or renaming either file can break the pairing.

History [ADR-214](implemented/ADR-214-read-paired-chapter-notes-in-context.yaml)

### `citation-assertion-provenance`

Current decision [ADR-063](implemented/ADR-063-model-citation-assertions-with-provenance.yaml) · [src/durable-objects/reference-library.workers.test.ts](../../src/durable-objects/reference-library.workers.test.ts) · [src/domain/citation/citation-assertions.test.ts](../../src/domain/citation/citation-assertions.test.ts)

- How does the library represent contradictory or uncertain source-to-source citation findings? — Store directed assertions with source, extraction method, time, and review state. Preserve conflicts side by side and distinguish confirmed, extracted, and inferred claims.

History [ADR-063](implemented/ADR-063-model-citation-assertions-with-provenance.yaml)

### `citation-batch-acceptance`

Current decision [ADR-192](implemented/ADR-192-bulk-accept-snowball-candidates.yaml) · [src/domain/citation/citation-expansion-acceptance.test.ts](../../src/domain/citation/citation-expansion-acceptance.test.ts) · [src/api/reference-library.test.ts](../../src/api/reference-library.test.ts)

- What happens if one DOI in a citation-expansion batch fails review? — Validate up to 25 unique DOIs against the refetched seed response and fetch all complete metadata before writing. Save all references and directional assertions in one Library transaction, or keep the whole batch unchanged.

History [ADR-192](implemented/ADR-192-bulk-accept-snowball-candidates.yaml)

### `citation-candidate-acceptance`

Current decision [ADR-138](implemented/ADR-138-accept-snowball-candidates-atomically.yaml) · [src/durable-objects/reference-library.workers.test.ts](../../src/durable-objects/reference-library.workers.test.ts) · [src/domain/citation/citation-expansion-acceptance.test.ts](../../src/domain/citation/citation-expansion-acceptance.test.ts)

- What must be checked before an unmatched cited work and its citation assertion enter the Library? — Recheck the seed's provider response fingerprint and the candidate's membership, retrieve its metadata, then create or reuse the work and citation assertion in one Library transaction.

History [ADR-138](implemented/ADR-138-accept-snowball-candidates-atomically.yaml)

### `citation-network-renderer`

Current decision [ADR-191](implemented/ADR-191-adopt-cytoscape-for-citation-graphs.yaml) · [src/client/citation/citation-network-graph.test.ts](../../src/client/citation/citation-network-graph.test.ts) · [src/client/citation/citation-network-panel.test.ts](../../src/client/citation/citation-network-panel.test.ts)

- What renders the citation network and how do users reach its actions? — Use Cytoscape for citation layout, pan, zoom and visual selection. The accessible provenance list retains every action even if the graph fails. The project map keeps its native DOM layout.

History [ADR-185](implemented/ADR-185-defer-graph-renderer-adoption.yaml) → [ADR-191](implemented/ADR-191-adopt-cytoscape-for-citation-graphs.yaml)

### `citation-page-navigation`

Current decision [ADR-131](implemented/ADR-131-navigate-citations-by-page-locator.yaml) · [src/client/citation/citations.test.ts](../../src/client/citation/citations.test.ts) · [src/client/context/context-resource-presenter.test.ts](../../src/client/context/context-resource-presenter.test.ts)

- When a citation has a numeric page locator and only project PDFs are available, where does activation take the reader? — Open the first cited page when exactly one project PDF is linked. Otherwise open publication context so the researcher can choose an artifact.

History [ADR-131](implemented/ADR-131-navigate-citations-by-page-locator.yaml)

### `citation-research-queue`

Current decision [ADR-193](implemented/ADR-193-persist-citation-research-queue.yaml) · [src/domain/citation/citation-research-queue.test.ts](../../src/domain/citation/citation-research-queue.test.ts) · [src/durable-objects/reference-library.workers.test.ts](../../src/durable-objects/reference-library.workers.test.ts)

- What happens when a researcher queues the same citation-trail reference again? — Keep one item per reference in the owner's queue of up to 128. Queueing it again updates its seed, direction and timestamp without expanding providers or changing reading state.

History [ADR-193](implemented/ADR-193-persist-citation-research-queue.yaml)

### `claim-evidence-relations`

Current decision [ADR-047](implemented/ADR-047-model-evidence-backed-claims.yaml) · [src/domain/workspace/workspace.test.ts](../../src/domain/workspace/workspace.test.ts) · [src/domain/knowledge.test.ts](../../src/domain/knowledge.test.ts)

- How does a project describe the role of a source annotation in a claim? — Link annotations to the claim with supports, contradicts, or extends. Record manuscript usage separately from those evidence relationships.

History [ADR-047](implemented/ADR-047-model-evidence-backed-claims.yaml)

### `claim-stress-test`

Current decision [ADR-235](implemented/ADR-235-stress-test-claims-with-researcher-questions.yaml) · [src/client/assistant/assistant-operations.test.ts](../../src/client/assistant/assistant-operations.test.ts) · [src/client/assistant/assistant-generation-presenter.test.ts](../../src/client/assistant/assistant-generation-presenter.test.ts)

- What must happen before a claim stress test produces an editable manuscript candidate? — Ask about reasoning, scope and strength, and exceptions against the selected passage and evidence. After the researcher answers all three, offer two to four replacements. Choosing one creates an ordinary reviewed passage-revision candidate.

History [ADR-235](implemented/ADR-235-stress-test-claims-with-researcher-questions.yaml)

### `codex-companion-backend`

Current decision [ADR-234](implemented/ADR-234-run-codex-through-the-local-companion.yaml) · [Verification](../../src/model-companion.test.ts)

- Where may the Codex SDK run generations for Kirjolab? — Select the Codex backend at companion startup. Use one allowlisted model and a separately authenticated file-backed Codex home. Browser calls stay on the existing local completion API, outside the hosted Worker.

History [ADR-234](implemented/ADR-234-run-codex-through-the-local-companion.yaml)

### `collaboration-acknowledgements`

Current decision [ADR-049](implemented/ADR-049-acknowledge-server-led-yjs-synchronization.yaml) · [src/client/collaboration/collaboration-session.test.ts](../../src/client/collaboration/collaboration-session.test.ts) · [src/client/collaboration/collaboration-socket.test.ts](../../src/client/collaboration/collaboration-socket.test.ts)

- When may the browser discard a locally queued Yjs update? — Retain updates in order until the server acknowledges durable application or recognizes a replay. Resend unacknowledged updates after reconnecting and synchronizing.

History [ADR-049](implemented/ADR-049-acknowledge-server-led-yjs-synchronization.yaml)

### `collaboration-storage-authority`

Current decision [ADR-040](implemented/ADR-040-use-durable-objects-and-r2-for-vertical-slice.yaml) · [Verification](../../src/durable-objects/document-room.workers.test.ts)

- Where are collaborative updates and their durable manuscript materialization coordinated? — A SQLite-backed DocumentRoom owns the collaboration unit and persists accepted Yjs state together with readable source.

History [ADR-040](implemented/ADR-040-use-durable-objects-and-r2-for-vertical-slice.yaml)

### `collaboration-upgrade-origin`

Current decision [ADR-048](implemented/ADR-048-secure-browser-collaboration-boundary.yaml) · [Verification](../../src/worker.test.ts)

- What origin does the Worker accept for a browser collaboration WebSocket upgrade? — Require an Origin exactly matching the request URL's origin before the upgrade reaches document state.

History [ADR-048](implemented/ADR-048-secure-browser-collaboration-boundary.yaml)

### `collaborative-source-state`

Current decision [ADR-037](implemented/ADR-037-synchronize-text-and-materialize-markdown.yaml) · [src/durable-objects/document-room.workers.test.ts](../../src/durable-objects/document-room.workers.test.ts) · [src/client/collaboration/collaboration-session.test.ts](../../src/client/collaboration/collaboration-session.test.ts)

- How is collaborative text kept portable and recoverable? — Synchronize text in a conflict-resolving sequence and materialize clean Markdown with a recoverable version boundary. Keep presence and selections separate.

History [ADR-037](implemented/ADR-037-synchronize-text-and-materialize-markdown.yaml)

### `corpus-artifact-selection`

Current decision [ADR-229](implemented/ADR-229-bound-corpus-library-rpc-queries.yaml) · [src/research-corpus/cloudflare-adapter.test.ts](../../src/research-corpus/cloudflare-adapter.test.ts) · [src/durable-objects/reference-library.workers.test.ts](../../src/durable-objects/reference-library.workers.test.ts)

- How much Library state may the Corpus adapter request to list or open PDFs? — Query a PDF-only catalog page of at most 100 items and 16 MiB with a storage-side cursor, or fetch one artifact and its optional live reference. Limit projected fields and omit storage locators from catalog items.

History [ADR-229](implemented/ADR-229-bound-corpus-library-rpc-queries.yaml)

### `corpus-data-plane`

Current decision [ADR-228](implemented/ADR-228-expose-corpus-through-http-and-mcp.yaml) · [src/research-corpus/http.test.ts](../../src/research-corpus/http.test.ts) · [src/research-corpus/mcp.test.ts](../../src/research-corpus/mcp.test.ts)

- How can a Corpus MCP client obtain the original PDF? — Keep original bytes in the authenticated HTTP data plane and return a protected representation URL through stateless MCP. Tools expose bounded metadata and extraction results without internal storage or owner keys.

History [ADR-228](implemented/ADR-228-expose-corpus-through-http-and-mcp.yaml)

### `corpus-mcp-handler`

Current decision [ADR-253](implemented/ADR-253-use-the-mcp-sdk-handler-directly.yaml) · [src/research-corpus/mcp.test.ts](../../src/research-corpus/mcp.test.ts) · [scripts/research-corpus.test.mjs](../../scripts/research-corpus.test.mjs)

- Which package supplies the stateless HTTP handler for Research Corpus MCP? — Use createMcpHandler from @modelcontextprotocol/server with a fresh server for each request. Validate Host before dispatch, retain authenticated owner selection and reject session GET and DELETE.

History [ADR-247](implemented/ADR-247-retire-mcp-peer-overrides.yaml) → [ADR-253](implemented/ADR-253-use-the-mcp-sdk-handler-directly.yaml)

### `corpus-mcp-schemas`

Current decision [ADR-248](implemented/ADR-248-use-valibot-for-corpus-mcp-schemas.yaml) · [Verification](../../src/research-corpus/mcp.test.ts)

- Which schema defines runtime validation and advertised JSON Schema for Corpus MCP tools? — Define strict tool inputs in Valibot and register them through toStandardJsonSchema. Validate resource variables before the service call, preserving noncoercing tool input, bounded pages and sanitized errors.

History [ADR-248](implemented/ADR-248-use-valibot-for-corpus-mcp-schemas.yaml)

### `cross-project-preferences`

Current decision [ADR-123](implemented/ADR-123-centralize-browser-local-preferences.yaml) · [src/views/home-preferences.test.ts](../../src/views/home-preferences.test.ts) · [src/client/assistant/model-provider-preferences.test.ts](../../src/client/assistant/model-provider-preferences.test.ts)

- Where are appearance, Vim, and model preferences edited and persisted? — Edit cross-project preferences in a shared keyboard-operable panel. Persist them in browser storage outside collaborative project data.

History [ADR-123](implemented/ADR-123-centralize-browser-local-preferences.yaml)

### `crossref-metadata-review`

Current decision [ADR-080](implemented/ADR-080-review-library-crossref-metadata.yaml) · [Verification](../../src/api/reference-library.test.ts)

- What protects a Library reference when the researcher accepts a Crossref metadata preview? — Refetch metadata for the normalized DOI, verify the reviewed fingerprint and DOI ownership, and apply only the selected fields with Crossref provenance.

History [ADR-080](implemented/ADR-080-review-library-crossref-metadata.yaml)

### `decision-registry`

Current decision [ADR-257](implemented/ADR-257-store-canonical-yaml-decisions.yaml) · [scripts/check-adr-registry.test.mjs](../../scripts/check-adr-registry.test.mjs) · [docs/adrs/replay.test.mjs](replay.test.mjs)

- How are significant architectural decisions identified and located? — Keep one numbered YAML record per decision under docs/adrs/. Its lifecycle directory determines where to find it. The index lists the record and the replay traces each policy through its revisions.

History [ADR-001](implemented/ADR-001-use-architecture-decision-records.yaml) → [ADR-257](implemented/ADR-257-store-canonical-yaml-decisions.yaml)

### `default-gate-mutation`

Current decision [ADR-134](implemented/ADR-134-keep-mutation-explicit.yaml) · [Verification](../../scripts/run-quality-gate.test.mjs)

- Which mutation run does the default local quality gate require? — The default gate completes after fast checks and browser tests. Invoke full or incremental mutation testing explicitly.

History [ADR-022](implemented/ADR-022-add-mutation-testing-gate.yaml) → [ADR-028](implemented/ADR-028-use-incremental-local-mutation-gate.yaml) → [ADR-134](implemented/ADR-134-keep-mutation-explicit.yaml)

### `demo-share-locator`

Current decision [ADR-095](implemented/ADR-095-decouple-public-share-locators.yaml) · [Verification](../../src/durable-objects/supporting-objects.workers.test.ts)

- How does a public share link distinguish two owners' demo projects? — Allocate a random public locator per owner-scoped demo and resolve its stored target after token validation. Ordinary projects retain their existing locators.

History [ADR-095](implemented/ADR-095-decouple-public-share-locators.yaml)

### `dependency-cost-report`

Current decision [ADR-174](implemented/ADR-174-report-dependency-costs-reproducibly.yaml) · [Verification](../../scripts/report-dependency-costs.test.mjs)

- How can a maintainer compare shipped dependency and browser asset costs? — Run npm run diagnostics:dependencies over the lockfile and existing built assets for unique production package versions and deterministic level-9 gzip sizes. Use --json for structured output.

History [ADR-174](implemented/ADR-174-report-dependency-costs-reproducibly.yaml)

### `deployment-diagnostics`

Current decision [ADR-183](implemented/ADR-183-report-deployment-and-shell-diagnostics.yaml) · [Verification](../../src/api/health.test.ts)

- How can someone identify the running Worker deployment separately from the browser shell? — Read deployment metadata from the uncached health response and display it alongside the shell fingerprint. When deployment metadata is unavailable, retain the shell fingerprint and report the local state.

History [ADR-183](implemented/ADR-183-report-deployment-and-shell-diagnostics.yaml)

### `development-tool-overrides`

Current decision [ADR-259](implemented/ADR-259-scope-development-tool-overrides.yaml) · [Verification](../../scripts/local-ci-dependencies.test.mjs)

- How are the temporary Stryker and Local CI security overrides constrained? — Scope minimatch and Zod overrides to affected development tools. Check workflow filters, mock-server configuration, mutation selection and both audits. Retire each override when its parent supports patched versions.

History [ADR-259](implemented/ADR-259-scope-development-tool-overrides.yaml)

### `discovered-work-identity`

Current decision [ADR-137](implemented/ADR-137-identify-discovered-works-across-providers.yaml) · [Verification](../../src/domain/reference-library/reference-discovery.test.ts)

- How are scholarly results recognized as the same work when a provider omits its DOI? — Merge results transitively on normalized DOI, OpenAlex, Semantic Scholar, arXiv, or PubMed identifiers. Preserve contributors and prefer the DOI as the import identity when available.

History [ADR-137](implemented/ADR-137-identify-discovered-works-across-providers.yaml)

### `doi-pdf-intake`

Current decision [ADR-055](implemented/ADR-055-use-reviewed-doi-intake-for-pdfs.yaml) · [src/integrations/crossref.test.ts](../../src/integrations/crossref.test.ts) · [src/durable-objects/document-room.workers.test.ts](../../src/durable-objects/document-room.workers.test.ts)

- What happens between previewing a DOI match for a project PDF and accepting it? — Refetch and verify the reviewed Crossref fingerprint before atomically creating or reusing the publication and linking the PDF.

History [ADR-055](implemented/ADR-055-use-reviewed-doi-intake-for-pdfs.yaml)

### `draft-claim-evidence`

Current decision [ADR-109](implemented/ADR-109-draft-reviewed-evidence-backed-claims.yaml) · [src/durable-objects/document-room.workers.test.ts](../../src/durable-objects/document-room.workers.test.ts) · [src/client/assistant/model-provider.test.ts](../../src/client/assistant/model-provider.test.ts)

- What evidence is required to turn a model-drafted proposition into a project claim? — Draft from one to twelve selected annotation snapshots and a researcher-chosen relation. Accept only after revalidating the snapshots, then create the claim and evidence links in one revision.

History [ADR-109](implemented/ADR-109-draft-reviewed-evidence-backed-claims.yaml)

### `draw-mode-touch`

Current decision [ADR-122](implemented/ADR-122-separate-pdf-selection-from-creation.yaml) · [Verification](../../src/client/library/library-pdf-markup-layer.test.ts)

- What happens when the researcher uses a finger instead of a pen or mouse in the private PDF Draw tool? — Reserve touch for page pan and pinch zoom. Use pen and mouse pointers to create freehand ink.

History [ADR-122](implemented/ADR-122-separate-pdf-selection-from-creation.yaml)

### `durable-object-runtime-tests`

Current decision [ADR-052](implemented/ADR-052-test-durable-objects-in-workers-runtime.yaml) · [src/durable-objects/supporting-objects.workers.test.ts](../../src/durable-objects/supporting-objects.workers.test.ts) · [src/durable-objects/migrations.workers.test.ts](../../src/durable-objects/migrations.workers.test.ts)

- Where do tests exercise the Durable Objects' SQLite and restart behavior? — Run dedicated Workers suites in local workerd through configured bindings. Use separate resource identities for cases within a shared test file.

History [ADR-052](implemented/ADR-052-test-durable-objects-in-workers-runtime.yaml)

### `e2e-artifact-analysis`

Current decision [ADR-210](implemented/ADR-210-isolate-e2e-artifact-analysis.yaml) · [Verification](../../scripts/local-development.test.mjs)

- Should the isolated end-to-end server run managed-browser artifact analysis jobs? — The E2E launcher selects disabled mode, so the queue acknowledges jobs without opening Browser Rendering. Production and ordinary development retain the enabled default.

History [ADR-210](implemented/ADR-210-isolate-e2e-artifact-analysis.yaml)

### `editor-bibtex-import`

Current decision [ADR-242](implemented/ADR-242-scope-reference-imports-to-active-project.yaml) · [Verification](../../src/client/library/library-reference-import-control.test.ts)

- What happens to project linkage when a researcher imports BibTeX from the editor? — Default to This project, importing into the Library and linking each imported source to the active project. Offer Library only for private intake. Importing adds no manuscript citation.

History [ADR-156](implemented/ADR-156-keep-bibtex-at-interoperability-boundaries.yaml) → [ADR-242](implemented/ADR-242-scope-reference-imports-to-active-project.yaml)

### `editor-indentation`

Current decision [ADR-207](implemented/ADR-207-configure-native-editor-indentation.yaml) · [Verification](../../src/client/editor/editor-indentation-control.test.ts)

- What handles Tab and Shift+Tab in the collaborative textarea? — A local controller inserts or indents with spaces or tabs, outdents selected lines and emits the ordinary input event. Default to two spaces and allow sizes one through eight. Source completion and Vim command modes keep their own Tab handling.

History [ADR-207](implemented/ADR-207-configure-native-editor-indentation.yaml)

### `editor-toolbar-overflow`

Current decision [ADR-121](implemented/ADR-121-keep-the-editor-toolbar-to-one-row.yaml) · [Verification](../../src/views/home.test.ts)

- How does the editor toolbar fit narrow widths while retaining infrequent controls? — Keep the toolbar on one row and put lower-frequency file, history, revision, and Vim controls in a labelled More menu.

History [ADR-121](implemented/ADR-121-keep-the-editor-toolbar-to-one-row.yaml)

### `existing-project-starting-point`

Current decision [ADR-168](implemented/ADR-168-instantiate-from-existing-projects.yaml) · [src/domain/project/project-templates.test.ts](../../src/domain/project/project-templates.test.ts) · [src/client/project/project-starting-point-browser.test.ts](../../src/client/project/project-starting-point-browser.test.ts)

- What does creating a project from an existing project copy? — Recheck source access, project its current state through the sanitized template seed, and create an independent project. Do not persist a personal template or live association.

History [ADR-168](implemented/ADR-168-instantiate-from-existing-projects.yaml)

### `expected-rpc-failures`

Current decision [ADR-097](implemented/ADR-097-model-routine-rpc-failures-as-results.yaml) · [src/durable-objects/document-room.workers.test.ts](../../src/durable-objects/document-room.workers.test.ts) · [src/api/edit-share.test.ts](../../src/api/edit-share.test.ts)

- How should a Durable Object report an expected conflict to its Worker caller? — Return a structured-clone-safe discriminated result and map its code at the caller. Propagate unexpected infrastructure or programming failures as exceptions.

History [ADR-097](implemented/ADR-097-model-routine-rpc-failures-as-results.yaml)

### `external-contract-validation`

Current decision [ADR-170](implemented/ADR-170-use-valibot-at-trust-boundaries.yaml) · [src/domain/reference-library/library-interchange.test.ts](../../src/domain/reference-library/library-interchange.test.ts) · [src/client/app/app-contracts.test.ts](../../src/client/app/app-contracts.test.ts)

- When should a data boundary use a Valibot schema? — Use a pinned Valibot schema when one bounded external or persisted contract replaces duplicated checks and structural types. Infer the validated type from the schema where practical.

History [ADR-170](implemented/ADR-170-use-valibot-at-trust-boundaries.yaml)

### `external-response-reading`

Current decision [ADR-173](implemented/ADR-173-share-bounded-external-response-reading.yaml) · [Verification](../../src/integrations/crossref.test.ts)

- Where should a provider enforce its response byte limit? — Use a shared request-local reader with the caller's byte ceiling and errors. Each provider still owns status handling, decoding policy, shape validation and domain mapping.

History [ADR-173](implemented/ADR-173-share-bounded-external-response-reading.yaml)

### `fallow-diagnostics`

Current decision [ADR-162](implemented/ADR-162-run-deep-quality-checks-before-push.yaml) · [scripts/run-pre-push-quality.test.mjs](../../scripts/run-pre-push-quality.test.mjs) · [scripts/run-fallow-prepush.test.mjs](../../scripts/run-fallow-prepush.test.mjs)

- When do Fallow diagnostics run, and how do they affect verification? — Keep on-demand diagnostics available and run Fallow before pushing JavaScript, TypeScript, package metadata, or Fallow configuration changes. Failure of the selected Fallow check blocks the push.

History [ADR-033](implemented/ADR-033-add-advisory-fallow-diagnostics.yaml) → [ADR-162](implemented/ADR-162-run-deep-quality-checks-before-push.yaml)

### `flowing-pdf-annotation-overlays`

Current decision [ADR-256](implemented/ADR-256-use-pdfjs-viewer-components.yaml) · [src/client/pdf/pdf-component-view.test.ts](../../src/client/pdf/pdf-component-view.test.ts) · [src/client/pdf/pdf-component-events.test.ts](../../src/client/pdf/pdf-component-events.test.ts)

- Who attaches the annotation overlay when a flowing PDF page is rendered? — Kirjolab attaches evidence overlays to pages rendered by PDFViewer. After eviction and re-rendering, restore markups, tool selection and pending drawing from the presenter.

History [ADR-222](implemented/ADR-222-keep-pdf-display-and-annotation-modes-independent.yaml) → [ADR-256](implemented/ADR-256-use-pdfjs-viewer-components.yaml)

### `forward-citation-discovery`

Current decision [ADR-190](implemented/ADR-190-discover-forward-citations-with-semantic-scholar.yaml) · [src/integrations/semantic-scholar.test.ts](../../src/integrations/semantic-scholar.test.ts) · [src/api/reference-library.test.ts](../../src/api/reference-library.test.ts)

- How are incoming citations discovered and verified before adding a citing work? — Fetch a bounded Semantic Scholar citations round, retaining DOI-backed citing works. On acceptance refetch the round and verify the DOI and reviewed fingerprint before saving metadata and the citing-work-to-seed assertion.

History [ADR-190](implemented/ADR-190-discover-forward-citations-with-semantic-scholar.yaml)

### `github-app-signing`

Current decision [ADR-171](implemented/ADR-171-delegate-github-app-signing.yaml) · [src/integrations/github-app-transport.workers.test.ts](../../src/integrations/github-app-transport.workers.test.ts) · [src/integrations/github-app.test.ts](../../src/integrations/github-app.test.ts)

- Which GitHub authentication operation is delegated to Octokit in Workers? — Use @octokit/auth-app to sign the App JWT, normalizing PKCS#1 keys to PKCS#8 first. Keep installation-token exchange and bounded repository requests in Kirjolab's request-scoped transport.

History [ADR-171](implemented/ADR-171-delegate-github-app-signing.yaml)

### `github-project-binding`

Current decision [ADR-132](implemented/ADR-132-synchronize-projects-with-github.yaml) · [src/api/github-sync.workers.test.ts](../../src/api/github-sync.workers.test.ts) · [src/api/github-connection.workers.test.ts](../../src/api/github-connection.workers.test.ts)

- What fixes the repository and content scope of a project's GitHub synchronization? — Bind one project to an installation, immutable repository ID, branch, and normalized subtree. Recheck the owner's GitHub access for operations and keep installation tokens request-scoped.

History [ADR-132](implemented/ADR-132-synchronize-projects-with-github.yaml)

### `github-sync-phases`

Current decision [ADR-165](implemented/ADR-165-separate-github-integration-phases.yaml) · [Verification](../../src/api/github-sync.workers.test.ts)

- How do import and synchronization share GitHub authority checks? — Separate new-workspace import from existing-workspace Pull and Publish. Share narrow remote-client and authorization contracts, and validate the bound repository identity for each operation.

History [ADR-165](implemented/ADR-165-separate-github-integration-phases.yaml)

### `hosted-workspace-identity`

Current decision [ADR-043](implemented/ADR-043-use-cloudflare-access-and-memberships.yaml) · [Verification](../../src/security/auth.test.ts)

- How does the Worker establish a hosted user identity before resolving workspace access? — Verify the Cloudflare Access JWT signature, issuer, audience, subject, email, and time claims. Derive the catalog key from the normalized email digest.

History [ADR-043](implemented/ADR-043-use-cloudflare-access-and-memberships.yaml)

### `imported-tikz`

Current decision [ADR-145](implemented/ADR-145-add-experimental-native-figures.yaml) · [src/domain/manuscript/latex-converter.test.ts](../../src/domain/manuscript/latex-converter.test.ts) · [src/domain/manuscript/native-figures.test.ts](../../src/domain/manuscript/native-figures.test.ts)

- What does the LaTeX importer do with a TikZ or PGFPlots environment? — Translate the recognized prepared-boxplot subset into versioned native figures. Preserve other environments as fenced source instead of approximating their graphics.

History [ADR-142](implemented/ADR-142-preserve-tikz-until-isolated-rendering.yaml) → [ADR-145](implemented/ADR-145-add-experimental-native-figures.yaml)

### `internal-design-system`

Current decision [ADR-129](implemented/ADR-129-codify-a-thin-internal-design-system.yaml) · [src/ui/markup.test.ts](../../src/ui/markup.test.ts) · [src/ui/icons.test.ts](../../src/ui/icons.test.ts) · [src/views/ui-inventory.test.ts](../../src/views/ui-inventory.test.ts)

- What can a new component share through Kirjolab's internal design system? — Reuse source-local CSS tokens and visual primitives, accessibility and state conventions, and typed trusted icons. Keep feature behavior and layout in the owning component.

History [ADR-129](implemented/ADR-129-codify-a-thin-internal-design-system.yaml)

### `ipad-viewport-zoom`

Current decision [ADR-196](implemented/ADR-196-lock-ipad-viewport-and-align-editor-layers.yaml) · [Verification](../../src/views/not-found.test.ts)

- Should the application allow browser pinch zoom on iPad? — Fix the application viewport at device width and scale one, allowing ordinary panning. The PDF reader retains its own zoom controls and gestures. Coarse-pointer textarea and highlight mirror text use the same 16px size.

History [ADR-177](implemented/ADR-177-prevent-accidental-ipad-ui-zoom.yaml) → [ADR-196](implemented/ADR-196-lock-ipad-viewport-and-align-editor-layers.yaml)

### `latex-archive-confirmation`

Current decision [ADR-141](implemented/ADR-141-import-latex-as-reviewed-markdown.yaml) · [src/api/latex-import.workers.test.ts](../../src/api/latex-import.workers.test.ts) · [src/domain/manuscript/latex-import.test.ts](../../src/domain/manuscript/latex-import.test.ts)

- Which LaTeX archive data may the Worker trust when the researcher confirms an import? — Validate paths and inspect and convert the bounded archive again with the reviewed root and bibliography selections. Only then initialize an editable Markdown project, without executing TeX.

History [ADR-141](implemented/ADR-141-import-latex-as-reviewed-markdown.yaml)

### `latex-production-parser`

Current decision [ADR-184](implemented/ADR-184-retain-bounded-latex-converter.yaml) · [Verification](../../src/lib/paper-import/latex-conversion.test.ts)

- Does production LaTeX import use the parser evaluated in the unified-latex spike? — Use the bounded production converter. Keep unified-latex development-only until a corpus-backed adapter meets committed coverage needs and removes the existing lexical processing.

History [ADR-184](implemented/ADR-184-retain-bounded-latex-converter.yaml)

### `layout-diagnostic-activation`

Current decision [ADR-215](implemented/ADR-215-keep-layout-diagnostics-local-and-opt-in.yaml) · [Verification](../../src/client/app/layout-diagnostics.test.ts)

- When may layout diagnostics collect measurements in the browser? — Activate only for the exact layout-debug=1 query. In that session keep bounded local viewport and interaction observations. Other sessions add no diagnostic measurements, listeners or controls.

History [ADR-215](implemented/ADR-215-keep-layout-diagnostics-local-and-opt-in.yaml)

### `library-archive-contents`

Current decision [ADR-069](implemented/ADR-069-use-csl-json-and-bounded-library-archives.yaml) · [Verification](../../src/domain/reference-library/library-interchange.test.ts)

- What does a portable private-library archive contain? — Bundle the manifest, CSL JSON references, and research metadata in kirjolab-library-v1. Link research state by exported reference identity and omit binary artifacts.

History [ADR-069](implemented/ADR-069-use-csl-json-and-bounded-library-archives.yaml)

### `library-context-host`

Current decision [ADR-071](implemented/ADR-071-host-reference-library-in-context.yaml) · [src/client/context/research-context.test.ts](../../src/client/context/research-context.test.ts) · [src/api/reference-library.test.ts](../../src/api/reference-library.test.ts)

- Where can an author open the private Library while working on a manuscript? — Activate the existing permanent, non-closable Library tab in Context and load the authorized owner library.

History [ADR-071](implemented/ADR-071-host-reference-library-in-context.yaml)

### `library-discovery-writes`

Current decision [ADR-136](implemented/ADR-136-federate-library-reference-discovery.yaml) · [src/api/reference-library.test.ts](../../src/api/reference-library.test.ts) · [src/client/library/library-discovery-results.test.ts](../../src/client/library/library-discovery-results.test.ts)

- When does a federated search result become part of the private Library? — Searching is read-only. Normalize the available provider results and add a work only after an explicit save through the CSL JSON import boundary.

History [ADR-136](implemented/ADR-136-federate-library-reference-discovery.yaml)

### `library-duplicate-pdf`

Current decision [ADR-087](implemented/ADR-087-reconcile-exact-pdf-duplicates.yaml) · [src/client/pdf/pdf-upload-queue.test.ts](../../src/client/pdf/pdf-upload-queue.test.ts) · [src/durable-objects/reference-library.workers.test.ts](../../src/durable-objects/reference-library.workers.test.ts)

- What does uploading identical PDF bytes twice to the same Library return? — Return the existing reference and artifact on the second upload. Treat it as a successful, non-retryable batch item.

History [ADR-087](implemented/ADR-087-reconcile-exact-pdf-duplicates.yaml)

### `library-filter-execution`

Current decision [ADR-066](implemented/ADR-066-filter-private-reference-library-locally.yaml) · [src/domain/reference-library/reference-filters.test.ts](../../src/domain/reference-library/reference-filters.test.ts) · [src/api/reference-library.test.ts](../../src/api/reference-library.test.ts)

- Where are private Library text filters and sorting evaluated? — Combine facets and sort the authorized snapshot locally. Search text is ephemeral, while including archived sources requires an explicit server query.

History [ADR-066](implemented/ADR-066-filter-private-reference-library-locally.yaml)

### `library-navigation-restoration`

Current decision [ADR-252](implemented/ADR-252-place-navigation-restore-in-surface-controls.yaml) · [src/client/preview/preview-navigation-control.test.ts](../../src/client/preview/preview-navigation-control.test.ts) · [src/views/home.test.ts](../../src/views/home.test.ts)

- How can someone restore hidden navigation in the standalone Library and PDF reader? — Place the restore action in the Library action row and the private PDF control rail. One owner synchronizes both controls and returns focus to the header toggle after restoring it.

History [ADR-252](implemented/ADR-252-place-navigation-restore-in-surface-controls.yaml)

### `library-reference-reconciliation`

Current decision [ADR-189](implemented/ADR-189-reconcile-library-references-explicitly.yaml) · [src/domain/reference-library/reconciliation.test.ts](../../src/domain/reference-library/reconciliation.test.ts) · [src/durable-objects/reference-library.workers.test.ts](../../src/durable-objects/reference-library.workers.test.ts)

- Which likely duplicates can a Library owner merge, and who chooses the canonical record? — Offer equal normalized DOIs or equal normalized title, year and first-author surname. Reject conflicting nonempty DOIs. The owner chooses the survivor and the Library revalidates the match, timestamps and external dependencies before moving records atomically.

History [ADR-189](implemented/ADR-189-reconcile-library-references-explicitly.yaml)

### `live-citation-provider-diagnostics`

Current decision [ADR-194](implemented/ADR-194-report-live-citation-provider-coverage.yaml) · [Verification](../../scripts/citation-provider-diagnostics.test.mjs)

- How should maintainers check live citation-provider coverage and completeness? — Run npm run diagnostics:citation-providers against the seed list or explicit DOIs. Report availability, candidate counts, completeness, truncation and time separately by provider and direction, outside routine CI.

History [ADR-194](implemented/ADR-194-report-live-citation-provider-coverage.yaml)

### `live-markdown-renderer`

Current decision [ADR-175](implemented/ADR-175-delegate-scientific-markdown-to-scholarmark.yaml) · [src/domain/manuscript/markdown.test.ts](../../src/domain/manuscript/markdown.test.ts) · [scripts/build-browser-shell.test.mjs](../../scripts/build-browser-shell.test.mjs)

- Which runtime renders the editable manuscript's live Markdown preview? — Use the public scholarmark/browser API for parsing, sanitization, and scientific Markdown rendering. Kirjolab retains project composition, authorized images, and navigation.

History [ADR-045](implemented/ADR-045-use-satteri-for-scientific-markdown.yaml) → [ADR-101](implemented/ADR-101-split-browser-runtimes.yaml) → [ADR-102](implemented/ADR-102-use-javascript-for-live-markdown-preview.yaml) → [ADR-175](implemented/ADR-175-delegate-scientific-markdown-to-scholarmark.yaml)

### `live-outline-hints`

Current decision [ADR-246](implemented/ADR-246-place-live-outline-and-hints-in-context.yaml) · [src/client/project/paragraph-analysis.test.ts](../../src/client/project/paragraph-analysis.test.ts) · [src/client/project/manuscript-outline-interaction.test.ts](../../src/client/project/manuscript-outline-interaction.test.ts)

- Where does the live manuscript outline belong and when may a model inspect a paragraph? — Derive the outline and local cues from composed Markdown in the right Context pane. After session opt-in, submit only the active paragraph and bounded context after a pause. Keep tentative analysis in memory and discard stale responses.

History [ADR-246](implemented/ADR-246-place-live-outline-and-hints-in-context.yaml)

### `local-model-discovery`

Current decision [ADR-115](implemented/ADR-115-discover-and-constrain-local-models.yaml) · [Verification](../../src/client/assistant/model-provider.test.ts)

- How does the browser discover model IDs from a configured local provider? — On explicit refresh, request the bounded model list derived from the configured local completions endpoint. Populate the selector with the returned IDs and let the researcher choose the model.

History [ADR-115](implemented/ADR-115-discover-and-constrain-local-models.yaml)

### `local-state-cleanup`

Current decision [ADR-211](implemented/ADR-211-clean-only-disposable-local-state.yaml) · [Verification](../../scripts/clean-local-state.test.mjs)

- What may npm run maintenance:clean delete? — Clean only named disposable paths beneath the repository root. Reject symlink roots and preserve Wrangler local state, generated builds and unknown ignored files.

History [ADR-211](implemented/ADR-211-clean-only-disposable-local-state.yaml)

### `manuscript-anchor-resolution`

Current decision [ADR-050](implemented/ADR-050-use-durable-manuscript-anchors.yaml) · [Verification](../../src/domain/manuscript/manuscript-anchor.test.ts)

- How does an evidence link survive manuscript edits, and what happens if its positions can no longer resolve? — Store Yjs-relative endpoints with the exact passage and context. Mark unresolvable endpoints stale rather than attaching the link to another occurrence of the words.

History [ADR-050](implemented/ADR-050-use-durable-manuscript-anchors.yaml)

### `manuscript-comment-navigation`

Current decision [ADR-074](implemented/ADR-074-host-comments-in-left-rail.yaml) · [Verification](../../src/client/workspace/workspace-rail-tabs.test.ts)

- Where does a contributor find project comments and the open-comment count? — Use the Comments mode in the left rail and show the open-comment count on its tab. Switching rail modes is local navigation.

History [ADR-074](implemented/ADR-074-host-comments-in-left-rail.yaml)

### `markdown-comment-content`

Current decision [ADR-135](implemented/ADR-135-add-inert-markdown-comment-blocks.yaml) · [Verification](../../src/domain/manuscript/markdown-comments.test.ts)

- Does text inside a manuscript block comment participate in composition or publication? — Retain comment text in canonical source and history while excluding it from include expansion, citation discovery, word counts, preview, and publication output.

History [ADR-135](implemented/ADR-135-add-inert-markdown-comment-blocks.yaml)

### `mcp-peer-overrides`

Current decision [ADR-247](implemented/ADR-247-retire-mcp-peer-overrides.yaml) · [Verification](../../scripts/research-corpus.test.mjs)

- How should the shipped MCP dependency graph obtain patched client and core implementations? — Remove the three client, core and SDK overrides. Resolve patched, peer-compatible upstream releases without forced installs, suppressed advisories or a lower audit threshold.

History [ADR-245](implemented/ADR-245-override-vulnerable-mcp-client-peers.yaml) → [ADR-247](implemented/ADR-247-retire-mcp-peer-overrides.yaml)

### `metadata-preview-cache`

Current decision [ADR-158](implemented/ADR-158-cache-metadata-previews-in-library-memory.yaml) · [src/durable-objects/reference-library.workers.test.ts](../../src/durable-objects/reference-library.workers.test.ts) · [src/api/reference-library.test.ts](../../src/api/reference-library.test.ts)

- When can an owner reuse a cached provider metadata preview? — Cache up to sixteen previews for five minutes in owner-scoped memory, keyed by the source, metadata, and enabled providers. Invalidate after edits or acceptance, and refetch providers on acceptance.

History [ADR-158](implemented/ADR-158-cache-metadata-previews-in-library-memory.yaml)

### `metadata-suggestion-placement`

Current decision [ADR-157](implemented/ADR-157-project-metadata-suggestions-into-the-editor.yaml) · [Verification](../../src/client/library/library-reference-metadata-editor.test.ts)

- Where does a researcher inspect suggested PDF and scholarly bibliographic fields? — Display each suggestion beside its matching field in the metadata editor. Retain distinct actions for manual edits, reviewed PDF values, and verified provider selections.

History [ADR-103](implemented/ADR-103-compose-metadata-from-several-providers.yaml) → [ADR-157](implemented/ADR-157-project-metadata-suggestions-into-the-editor.yaml)

### `missing-backup-binaries`

Current decision [ADR-244](implemented/ADR-244-report-unavailable-legacy-history-images.yaml) · [src/durable-objects/backup-coordinator.workers.test.ts](../../src/durable-objects/backup-coordinator.workers.test.ts) · [src/domain/backup/backups.test.ts](../../src/domain/backup/backups.test.ts)

- May an owner backup complete when a binary referenced by retained project history is missing? — Record a missing legacy image only when current state omits it, all referencing revisions and a removal checkpoint predate July 31, 2026 UTC, and no later or undated removal exists. Missing PDFs and other required binaries still fail the backup.

History [ADR-090](implemented/ADR-090-combine-pitr-with-change-aware-r2-backups.yaml) → [ADR-244](implemented/ADR-244-report-unavailable-legacy-history-images.yaml)

### `model-companion-environment`

Current decision [ADR-117](implemented/ADR-117-scope-dotenv-loading-to-the-model-companion.yaml) · [Verification](../../src/deploy-production.test.ts)

- How do production Wrangler commands avoid loading private companion settings from .env? — Set CLOUDFLARE\_LOAD\_DEV\_VARS\_FROM\_DOT\_ENV=false on every production Wrangler subprocess. Keep model credentials in the separate companion environment.

History [ADR-117](implemented/ADR-117-scope-dotenv-loading-to-the-model-companion.yaml)

### `model-companion-forwarding`

Current decision [ADR-255](implemented/ADR-255-package-the-gateway-model-companion.yaml) · [Verification](../../src/model-companion.test.ts)

- When may the installed model companion forward to a non-loopback gateway? — A configured upstream API key permits one HTTPS completion URL and one named model. Require the exact browser origin and a separate browser bearer token. Send the upstream key only to that gateway; credential-free forwarding stays on loopback.

History [ADR-255](implemented/ADR-255-package-the-gateway-model-companion.yaml)

### `model-output-review`

Current decision [ADR-254](implemented/ADR-254-summarize-the-manuscript-outline-on-demand.yaml) · [src/client/assistant/model-outline-summary.test.ts](../../src/client/assistant/model-outline-summary.test.ts) · [src/client/assistant/model-paragraph-analysis.test.ts](../../src/client/assistant/model-paragraph-analysis.test.ts) · [src/durable-objects/document-room.workers.test.ts](../../src/durable-objects/document-room.workers.test.ts)

- Which model outputs go through candidate review and explicit application? — Keep proposed changes behind review and explicit application. Paragraph analysis and on-demand outline summaries are observational and create no candidate.

History [ADR-039](implemented/ADR-039-require-reviewable-model-operations.yaml) → [ADR-246](implemented/ADR-246-place-live-outline-and-hints-in-context.yaml) → [ADR-254](implemented/ADR-254-summarize-the-manuscript-outline-on-demand.yaml)

### `native-project-archive`

Current decision [ADR-241](implemented/ADR-241-add-lossless-native-project-archives.yaml) · [src/api/project-interchange.workers.test.ts](../../src/api/project-interchange.workers.test.ts) · [src/domain/project/project-archive.test.ts](../../src/domain/project/project-archive.test.ts)

- What must a native project archive contain to support a lossless round trip? — Capture one coherent project revision with the declared files, binary payloads, relationships and portable metadata. Record identities, paths, sizes, digests and exclusions. Fail on missing required bytes or unresolved internal relationships.

History [ADR-241](implemented/ADR-241-add-lossless-native-project-archives.yaml)

### `npm-audit-outage-policy`

Current decision [ADR-236](implemented/ADR-236-use-dependency-review-for-audit-outages.yaml) · [Verification](../../scripts/run-security-audit.test.mjs)

- When may an npm registry outage be tolerated during verification? — Only pull-request CI with a successful high-severity runtime Dependency Review may accept an exhausted recognized transport error after three audit attempts. Completed vulnerability reports, unknown failures and local or main-branch runs remain blocking.

History [ADR-236](implemented/ADR-236-use-dependency-review-for-audit-outages.yaml)

### `offline-manuscript-replay`

Current decision [ADR-106](implemented/ADR-106-persist-offline-manuscript-edits.yaml) · [src/client/platform/offline-workspace.test.ts](../../src/client/platform/offline-workspace.test.ts) · [src/client/collaboration/collaboration.test.ts](../../src/client/collaboration/collaboration.test.ts)

- How does an editor recover pending manuscript changes when connectivity returns? — Restore the identity- and workspace-scoped IndexedDB copy, then send the Yjs difference from the last acknowledged server vector after the new connection synchronizes.

History [ADR-106](implemented/ADR-106-persist-offline-manuscript-edits.yaml)

### `offline-shell-version`

Current decision [ADR-143](implemented/ADR-143-fingerprint-browser-shell-assets.yaml) · [scripts/build-browser-shell.test.mjs](../../scripts/build-browser-shell.test.mjs) · [src/client/platform/offline-service-worker.test.ts](../../src/client/platform/offline-service-worker.test.ts)

- How do clients avoid combining cached browser assets from different builds? — Fingerprint the runtime asset bytes and derive the offline cache version from the application, stylesheet, and runtimes. An activated update offers a refresh after preserving local manuscript work.

History [ADR-143](implemented/ADR-143-fingerprint-browser-shell-assets.yaml)

### `open-access-pdf-acquisition`

Current decision [ADR-195](implemented/ADR-195-resolve-open-access-pdfs.yaml) · [src/integrations/open-access-pdf.test.ts](../../src/integrations/open-access-pdf.test.ts) · [src/client/library/open-access-pdf-dialog.test.ts](../../src/client/library/open-access-pdf-dialog.test.ts)

- How does a researcher acquire an open PDF for a DOI-backed reference? — Preview the location and provenance from OpenAlex or the configured Unpaywall fallback. On explicit import the server refetches the reviewed location and validates the fingerprint and bounded PDF before saving it.

History [ADR-195](implemented/ADR-195-resolve-open-access-pdfs.yaml)

### `optional-deployment-capabilities`

Current decision [ADR-221](implemented/ADR-221-gate-optional-integrations-by-deployment-capability.yaml) · [src/deployment-capabilities.test.ts](../../src/deployment-capabilities.test.ts) · [src/api/workspace-github-capability.workers.test.ts](../../src/api/workspace-github-capability.workers.test.ts)

- How does the browser know whether a deployment supports GitHub integration? — The server validates all required configuration, then exposes only boolean availability through bootstrap data. Hide unavailable entry points and keep secrets and missing-field details server-side.

History [ADR-221](implemented/ADR-221-gate-optional-integrations-by-deployment-capability.yaml)

### `outline-summary-generation`

Current decision [ADR-254](implemented/ADR-254-summarize-the-manuscript-outline-on-demand.yaml) · [src/client/project/outline-summaries.test.ts](../../src/client/project/outline-summaries.test.ts) · [src/client/assistant/model-outline-summary.test.ts](../../src/client/assistant/model-outline-summary.test.ts)

- What triggers model-generated outline summaries, and what happens when prose changes? — Start generation explicitly from the current section, with bounded paragraph batches. Synthesize headings from their sections and children. Keep results in browser memory, mark changed sections stale and allow section refresh.

History [ADR-254](implemented/ADR-254-summarize-the-manuscript-outline-on-demand.yaml)

### `overlapping-private-highlights`

Current decision [ADR-120](implemented/ADR-120-extend-private-pdf-annotations-in-place.yaml) · [Verification](../../src/durable-objects/reference-library.workers.test.ts)

- What happens when a new private highlight overlaps an existing one on the same PDF page? — Keep the most recently updated matching highlight's ID and creation time, and merge geometry, quotation, and distinct comments within the existing bounds.

History [ADR-120](implemented/ADR-120-extend-private-pdf-annotations-in-place.yaml)

### `paper-import-core`

Current decision [ADR-223](implemented/ADR-223-incubate-paper-import-core.yaml) · [src/lib/paper-import/paper-import-boundary.test.ts](../../src/lib/paper-import/paper-import-boundary.test.ts) · [scripts/paper-import-package.test.mjs](../../scripts/paper-import-package.test.mjs)

- What can other applications consume from the paper-import package candidate? — Expose bounded LaTeX archive inspection, neutral conversion, source provenance, preview identity, conformance fixtures and PDF page-text contracts. Product templates, storage, authorization, OCR and browser lifecycle remain in the adapters.

History [ADR-223](implemented/ADR-223-incubate-paper-import-core.yaml)

### `paper-import-release-identity`

Current decision [ADR-226](implemented/ADR-226-publish-immutable-package-assets.yaml) · [Verification](../../scripts/paper-import-package.test.mjs)

- How can a consumer verify a released paper-import tarball? — Use the append-only per-version manifest with exact toolchain, tarball filename, byte count and SHA-256. Pack through npm run paper-import:pack and ship a new version when bytes change.

History [ADR-226](implemented/ADR-226-publish-immutable-package-assets.yaml)

### `pdf-analysis-core`

Current decision [ADR-181](implemented/ADR-181-incubate-pdf-analysis-core.yaml) · [Verification](../../src/lib/pdf-analysis/references-pdf.test.ts)

- What input can the PDF-analysis core accept from browser and server adapters? — Pass normalized pages, spans, bitmaps, viewports and native annotations. The core detects and deduplicates highlights and references, while adapters load PDF.js documents and manage resources.

History [ADR-181](implemented/ADR-181-incubate-pdf-analysis-core.yaml)

### `pdf-annotation-selectors`

Current decision [ADR-038](implemented/ADR-038-store-pdf-annotations-separately.yaml) · [src/client/pdf/pdf-selection.test.ts](../../src/client/pdf/pdf-selection.test.ts) · [src/durable-objects/document-room.workers.test.ts](../../src/durable-objects/document-room.workers.test.ts)

- What identifies an excerpt in an immutable source PDF? — Keep annotations separate from PDF bytes. Record the artifact identity, page, geometry, exact quotation, and surrounding text for recovery.

History [ADR-038](implemented/ADR-038-store-pdf-annotations-separately.yaml)

### `pdf-byte-deduplication`

Current decision [ADR-240](implemented/ADR-240-deduplicate-pdf-bytes-across-libraries-and-projects.yaml) · [src/durable-objects/pdf-blob-authority.workers.test.ts](../../src/durable-objects/pdf-blob-authority.workers.test.ts) · [src/pdf-blob.test.ts](../../src/pdf-blob.test.ts)

- What can be shared when different Libraries or projects upload identical PDFs? — Reuse one immutable private R2 object per verified SHA-256 digest. Keep filenames, permissions, annotations, provenance and lifecycle on separate scoped records. The upload response must not reveal a match in another scope.

History [ADR-240](implemented/ADR-240-deduplicate-pdf-bytes-across-libraries-and-projects.yaml)

### `pdf-citation-key-refinement`

Current decision [ADR-154](implemented/ADR-154-refine-linked-pdf-reference-keys.yaml) · [src/durable-objects/reference-library.workers.test.ts](../../src/durable-objects/reference-library.workers.test.ts) · [src/durable-objects/document-room.workers.test.ts](../../src/durable-objects/document-room.workers.test.ts) · [src/api/reference-library.test.ts](../../src/api/reference-library.test.ts)

- Can a manual or explicitly reviewed metadata correction change a new PDF draft's generated key before its first project link? — Recompute the key from the corrected metadata using the unique-key allocator. The result may equal the old key.
- For a newly created PDF draft, can a manual or explicitly reviewed correction to an author or publication year change its generated key after its first project link? — Recompute the generated library key. The PDF remains refinable after its first project link.
- For a newly created PDF draft that was linked and later unlinked from every project, can a subsequent manual or explicitly reviewed correction change its generated key? — Recompute the key on correction. The PDF remains refinable after unlinking.
- What happens to the PDF's generated key when a researcher only previews a metadata suggestion? — Keep the existing key during preview.
- Which identifier ties a project citation to the same library source across metadata corrections? — The library UUID remains the relational identity across corrections and alias changes.
- When a linked PDF key changes, what happens in a project whose alias exactly matches the old generated key and whose new alias is free? — On successful propagation, replace the alias and rewrite its canonical citations and derived bibliography in one project revision.
- When a linked PDF key changes, what happens to a project alias the researcher customized to a different value? — Preserve the project alias and its citations. The library key may still improve.
- When a linked PDF key changes, what happens if the matching generated project alias would collide with another alias on replacement? — Preserve the existing alias and its citations in that project. Other projects can accept the replacement independently.

History [ADR-076](implemented/ADR-076-assign-immutable-reference-keys.yaml) → [ADR-083](implemented/ADR-083-finalize-provisional-reference-keys.yaml) → [ADR-154](implemented/ADR-154-refine-linked-pdf-reference-keys.yaml)

### `pdf-context-session-ownership`

Current decision [ADR-200](implemented/ADR-200-extract-the-pdf-context-session.yaml) · [Verification](../../src/client/context/pdf-context-session.test.ts)

- What state can the PDF context session own? — The session coordinates viewer loads, stale completions, overlays, scroll restoration and resize. The context presenter retains canonical tabs, authorization inputs and navigation destinations.

History [ADR-200](implemented/ADR-200-extract-the-pdf-context-session.yaml)

### `pdf-display-tool-independence`

Current decision [ADR-222](implemented/ADR-222-keep-pdf-display-and-annotation-modes-independent.yaml) · [Verification](../../src/client/pdf/pdf-component-events.test.ts)

- Does selecting Note or Draw change the persisted PDF display mode? — Keep display mode independent of annotation-tool selection. Only explicit view controls change or persist single, continuous or spread mode.

History [ADR-222](implemented/ADR-222-keep-pdf-display-and-annotation-modes-independent.yaml)

### `pdf-held-ink-shapes`

Current decision [ADR-169](implemented/ADR-169-recognize-held-pdf-drawing-shapes.yaml) · [src/client/pdf/drawn-shape-recognition.test.ts](../../src/client/pdf/drawn-shape-recognition.test.ts) · [src/client/library/library-pdf-markup-layer.test.ts](../../src/client/library/library-pdf-markup-layer.test.ts)

- When can a freehand PDF ink stroke become a geometric shape? — After an 850 ms hold, attempt bounded shape recognition and geometric fitting. Ignore small endpoint jitter and preserve freehand ink when confidence or geometry checks fail.

History [ADR-169](implemented/ADR-169-recognize-held-pdf-drawing-shapes.yaml)

### `pdf-link-activation`

Current decision [ADR-159](implemented/ADR-159-render-pdf-links-in-the-active-page.yaml) · [Verification](../../src/client/pdf/pdf-component-events.test.ts)

- How does the reader open a link annotation on the active PDF page? — Resolve internal destinations in the loaded PDF and navigate to their page and available position. Open permitted external URLs in an isolated new tab.

History [ADR-159](implemented/ADR-159-render-pdf-links-in-the-active-page.yaml)

### `pdf-metadata-extraction`

Current decision [ADR-079](implemented/ADR-079-review-bounded-pdf-metadata.yaml) · [Verification](../../src/client/pdf/pdf-metadata.test.ts)

- What can the browser use to suggest metadata for a private PDF? — Read PDF document-information fields and at most the first three pages with bounded text. Leave missing metadata unresolved.

History [ADR-079](implemented/ADR-079-review-bounded-pdf-metadata.yaml)

### `pdf-metadata-provider-input`

Current decision [ADR-085](implemented/ADR-085-unify-reviewed-metadata-refinement.yaml) · [src/api/reference-library.test.ts](../../src/api/reference-library.test.ts) · [src/durable-objects/reference-library.workers.test.ts](../../src/durable-objects/reference-library.workers.test.ts)

- What may the Library submit to a scholarly metadata provider when refining a PDF? — Check the artifact belongs to the target reference. Use bounded bibliographic hints for lookup and keep PDF bytes and opening-page text private.

History [ADR-085](implemented/ADR-085-unify-reviewed-metadata-refinement.yaml)

### `pdf-object-authority`

Current decision [ADR-250](implemented/ADR-250-resolve-current-pdf-objects-before-editing.yaml) · [src/lib/pdf-cross-reference.test.ts](../../src/lib/pdf-cross-reference.test.ts) · [src/api/annotated-pdf.test.ts](../../src/api/annotated-pdf.test.ts)

- Which object definition may annotated PDF export or sharing edit? — Follow the final cross-reference section and its predecessors, honoring newest definitions, generations and free entries. Expand only referenced compressed members and verify the normalized page tree before applying annotations.

History [ADR-250](implemented/ADR-250-resolve-current-pdf-objects-before-editing.yaml)

### `pdf-page-renderer`

Current decision [ADR-256](implemented/ADR-256-use-pdfjs-viewer-components.yaml) · [Verification](../../src/client/pdf/pdf-component-view.test.ts)

- Who owns page layout and rendering in the project and Library PDF readers? — Use the pinned PDF.js PDFViewer component for single-page, continuous, and spread layouts. It measures and renders pages, applies scale and rotation, and hosts Kirjolab evidence overlays.

History [ADR-041](implemented/ADR-041-render-pdfs-with-pdfjs.yaml) → [ADR-256](implemented/ADR-256-use-pdfjs-viewer-components.yaml)

### `pdf-reference-acceptance`

Current decision [ADR-187](implemented/ADR-187-review-pdf-references-server-side.yaml) · [Verification](../../src/durable-objects/reference-library.workers.test.ts)

- When may extracted PDF references reuse an existing Library source automatically? — The owner Library revalidates the fingerprint and candidate in its transaction. Reuse an exact normalized DOI automatically. A title, year and first-author suggestion requires the researcher's explicit selection.

History [ADR-187](implemented/ADR-187-review-pdf-references-server-side.yaml)

### `pdf-reference-quality-report`

Current decision [ADR-188](implemented/ADR-188-report-pdf-reference-quality.yaml) · [Verification](../../scripts/pdf-reference-quality.test.mjs)

- How can parser quality be measured without using private uploaded papers? — Run npm run diagnostics:pdf-references over the versioned synthetic corpus for precision, recall, F1 and failure examples. Keep the report advisory and offline.

History [ADR-188](implemented/ADR-188-report-pdf-reference-quality.yaml)

### `pdf-zoom-rendering`

Current decision [ADR-256](implemented/ADR-256-use-pdfjs-viewer-components.yaml) · [src/client/pdf/pdf-component-view.test.ts](../../src/client/pdf/pdf-component-view.test.ts) · [src/client/pdf/pdf-component-events.test.ts](../../src/client/pdf/pdf-component-events.test.ts)

- Who commits a PDF page's dimensions, canvas, and text when the reader changes zoom? — Send scale and fit commands to the PDF.js viewer component. It measures pages and schedules visible canvas and text rendering, while Kirjolab attaches its evidence overlays.

History [ADR-126](implemented/ADR-126-buffer-pdf-zoom-rendering.yaml) → [ADR-256](implemented/ADR-256-use-pdfjs-viewer-components.yaml)

### `phrasing-pattern-sources`

Current decision [ADR-140](implemented/ADR-140-derive-phrasing-guidance-from-licensed-papers.yaml) · [Verification](../../src/domain/manuscript/phrasing-guidance.test.ts)

- What material can enter the academic phrasing pattern inventory? — Derive recurring patterns independently from CC0 and CC BY papers, with source, licence, retrieval, and extraction provenance. Exclude Academic Phrasebank material.

History [ADR-140](implemented/ADR-140-derive-phrasing-guidance-from-licensed-papers.yaml)

### `portable-sqlite-boundary`

Current decision [ADR-220](implemented/ADR-220-establish-portable-self-host-boundaries.yaml) · [Verification](../../src/persistence/sqlite/node.test.ts)

- Which persistence contract is shared by hosted and self-host adapters? — Use a provider-neutral contract for synchronous statements, typed queries and atomic transactions. Adapt Durable Object SQLite and Node's node:sqlite separately. Keep authorization and coordination with their existing owners.

History [ADR-220](implemented/ADR-220-establish-portable-self-host-boundaries.yaml)

### `pre-push-checks`

Current decision [ADR-216](implemented/ADR-216-bound-pull-request-mutation-ci.yaml) · [scripts/run-pre-push-quality.test.mjs](../../scripts/run-pre-push-quality.test.mjs) · [scripts/run-fallow-prepush.test.mjs](../../scripts/run-fallow-prepush.test.mjs)

- What verification does the repository-managed pre-push hook select? — Run affected guardrails and the selected Fallow and Stryker checks. For mutation configuration changes, mutate affected configured sources plus the stable canary. A selected check failure blocks the push.

History [ADR-014](implemented/ADR-014-run-the-fast-gate-on-pre-push.yaml) → [ADR-026](implemented/ADR-026-run-affected-guardrails-when-possible.yaml) → [ADR-162](implemented/ADR-162-run-deep-quality-checks-before-push.yaml) → [ADR-216](implemented/ADR-216-bound-pull-request-mutation-ci.yaml)

### `prepush-mutation-config`

Current decision [ADR-216](implemented/ADR-216-bound-pull-request-mutation-ci.yaml) · [Verification](../../scripts/run-pre-push-quality.test.mjs)

- Which mutation scope runs before a push that changes mutation configuration? — Run affected configured sources and a stable canary for configuration changes. Keep the full incremental refresh available as an explicit manual command.

History [ADR-162](implemented/ADR-162-run-deep-quality-checks-before-push.yaml) → [ADR-216](implemented/ADR-216-bound-pull-request-mutation-ci.yaml)

### `preview-source-navigation`

Current decision [ADR-139](implemented/ADR-139-map-preview-elements-through-composition-source-spans.yaml) · [src/client/preview/source-preview-sync.test.ts](../../src/client/preview/source-preview-sync.test.ts) · [src/client/preview/workspace-preview.test.ts](../../src/client/preview/workspace-preview.test.ts)

- How is a location in rendered Preview mapped back to its authored Markdown file? — Map sanitized parser offsets through composition source spans to file-qualified positions. For repeated occurrences prefer the match nearest the viewport. Linked scrolling follows the leading pane without moving the editor caret.

History [ADR-139](implemented/ADR-139-map-preview-elements-through-composition-source-spans.yaml)

### `private-corpus-mcp-authentication`

Current decision [ADR-230](implemented/ADR-230-authenticate-private-corpus-mcp-with-access.yaml) · [src/research-corpus/worker.test.ts](../../src/research-corpus/worker.test.ts) · [src/deploy-research-corpus.test.ts](../../src/deploy-research-corpus.test.ts)

- How may an external MCP client authenticate to a private user's corpus? — Use the private Access application's Managed OAuth flow. Verify the signed user assertion and derive ownership from the verified email. Unmapped service tokens cannot select a user's corpus.

History [ADR-228](implemented/ADR-228-expose-corpus-through-http-and-mcp.yaml) → [ADR-230](implemented/ADR-230-authenticate-private-corpus-mcp-with-access.yaml)

### `private-highlight-geometry`

Current decision [ADR-110](implemented/ADR-110-make-private-pdf-reading-routable-and-geometric.yaml) · [src/api/annotated-pdf.test.ts](../../src/api/annotated-pdf.test.ts) · [src/client/pdf/pdf-selection.test.ts](../../src/client/pdf/pdf-selection.test.ts)

- How is a saved text highlight located when a Library PDF is reopened or exported? — Retain normalized line rectangles for new highlights and export their geometry as PDF highlight annotations. Keep older quote-only highlights readable as page comments.

History [ADR-082](implemented/ADR-082-capture-private-library-pdf-highlights.yaml) → [ADR-110](implemented/ADR-110-make-private-pdf-reading-routable-and-geometric.yaml)

### `private-pdf-annotation-storage`

Current decision [ADR-105](implemented/ADR-105-keep-pdf-markup-private-and-page-anchored.yaml) · [src/durable-objects/reference-library.workers.test.ts](../../src/durable-objects/reference-library.workers.test.ts) · [src/api/annotated-pdf.test.ts](../../src/api/annotated-pdf.test.ts)

- Where are page notes and freehand drawings stored while editing a Library PDF? — Store normalized page coordinates and markup in the owner's Reference Library. An explicit annotated export derives a PDF copy from the immutable source bytes.

History [ADR-105](implemented/ADR-105-keep-pdf-markup-private-and-page-anchored.yaml)

### `private-pdf-selection`

Current decision [ADR-082](implemented/ADR-082-capture-private-library-pdf-highlights.yaml) · [src/client/library/library-pdf-annotation-forms.test.ts](../../src/client/library/library-pdf-annotation-forms.test.ts) · [src/durable-objects/reference-library.workers.test.ts](../../src/durable-objects/reference-library.workers.test.ts)

- What does selecting text in an owner-private Library PDF do? — Create an ephemeral private highlight draft. Saving it requires an explicit owner action and does not share it with a project.

History [ADR-081](implemented/ADR-081-read-private-library-pdfs-in-context.yaml) → [ADR-082](implemented/ADR-082-capture-private-library-pdf-highlights.yaml)

### `private-pdf-tool-placement`

Current decision [ADR-201](implemented/ADR-201-prioritize-frequent-pdf-tools.yaml) · [Verification](../../src/views/home-pdf-components.test.ts)

- Which PDF controls should remain visible while a researcher reads or annotates? — Keep paging, page indicator, search, Select, Note, Draw and annotation overview visible. Put layout, zoom, rotation and contents in View, and references, download and export in PDF actions.

History [ADR-201](implemented/ADR-201-prioritize-frequent-pdf-tools.yaml)

### `private-reader-inspector`

Current decision [ADR-124](implemented/ADR-124-host-private-pdf-tools-in-the-left-rail.yaml) · [src/client/library/library-pdf-inspector.test.ts](../../src/client/library/library-pdf-inspector.test.ts) · [src/views/home-pdf-components.test.ts](../../src/views/home-pdf-components.test.ts)

- Where can a researcher inspect and edit annotations without permanently narrowing a private PDF page? — Keep persistent controls in the left rail. Open a transient annotation inspector for text capture, notes, and saved markups, and restore focus when it closes.

History [ADR-124](implemented/ADR-124-host-private-pdf-tools-in-the-left-rail.yaml)

### `production-release-preflight`

Current decision [ADR-089](implemented/ADR-089-require-a-fail-closed-production-release.yaml) · [Verification](../../src/deploy-production.test.ts)

- What must a production Worker deployment validate before uploading? — Require a real HTTPS custom hostname, the Access team domain and audience, Access authentication mode, and a successful strict Wrangler dry run.

History [ADR-089](implemented/ADR-089-require-a-fail-closed-production-release.yaml)

### `project-citation-profile`

Current decision [ADR-065](implemented/ADR-065-render-project-publication-profiles.yaml) · [src/domain/publication/export-pipeline.test.ts](../../src/domain/publication/export-pipeline.test.ts) · [src/durable-objects/document-room.workers.test.ts](../../src/durable-objects/document-room.workers.test.ts)

- Where are citation style and locale selected for publication? — Use the versioned project publication profile for preview and export. Preserve the profile with history and record its settings in the export manifest.

History [ADR-065](implemented/ADR-065-render-project-publication-profiles.yaml)

### `project-creation-entry`

Current decision [ADR-243](implemented/ADR-243-guide-project-creation-and-normalize-source-archives.yaml) · [src/domain/project/project-source-archive.test.ts](../../src/domain/project/project-source-archive.test.ts) · [src/client/project/project-starting-point-browser.test.ts](../../src/client/project/project-starting-point-browser.test.ts)

- Where does project creation begin, and how are source ZIP choices confirmed? — Start at /projects/new. Preview and review the starting point and setup before creation. Normalize a selected Markdown source ZIP in memory and bind the entry, bibliography and PDF choices to the preview digest.

History [ADR-243](implemented/ADR-243-guide-project-creation-and-normalize-source-archives.yaml)

### `project-entry-selection`

Current decision [ADR-133](implemented/ADR-133-resolve-optional-project-entry-files.yaml) · [src/domain/project/project-files.test.ts](../../src/domain/project/project-files.test.ts) · [src/durable-objects/document-room.workers.test.ts](../../src/durable-objects/document-room.workers.test.ts)

- Which Markdown file roots a project's composed manuscript? — Persist the owner's explicitly selected Markdown file. Reject an unknown selection. When the owner omits it, prefer root main.md and then the first normalized Markdown path. Later renames and additions preserve the chosen file identity.

History [ADR-057](implemented/ADR-057-compose-projects-from-main.yaml) → [ADR-133](implemented/ADR-133-resolve-optional-project-entry-files.yaml)

### `project-file-quick-open`

Current decision [ADR-161](implemented/ADR-161-filter-and-quick-open-project-files.yaml) · [Verification](../../src/client/project/project-tree-panel.test.ts)

- What does the project quick-open shortcut search, and when does it open a file? — Command-P or Control-P opens the Files rail's transient path filter in workspace mode. Enter opens the first matching Markdown file and returns focus to the editor.

History [ADR-161](implemented/ADR-161-filter-and-quick-open-project-files.yaml)

### `project-folder-moves`

Current decision [ADR-099](implemented/ADR-099-persist-project-folders-and-atomic-tree-moves.yaml) · [src/durable-objects/document-room.workers.test.ts](../../src/durable-objects/document-room.workers.test.ts) · [src/domain/project/project-files.test.ts](../../src/domain/project/project-files.test.ts)

- What changes together when a researcher moves a project folder? — Move the folder and descendant file and folder paths, rewrite affected relative include directives, and record one project revision while preserving stable identities.

History [ADR-099](implemented/ADR-099-persist-project-folders-and-atomic-tree-moves.yaml)

### `project-highlight-adjustment`

Current decision [ADR-067](implemented/ADR-067-adjust-highlight-strokes-nondestructively.yaml) · [Verification](../../src/durable-objects/document-room.workers.test.ts)

- How can a researcher correct the quote or rectangles of an individual highlight stroke? — Address the annotation and stroke by stable identity, edit the quotation or bounded geometry in place, and retain the annotation's relationships.

History [ADR-067](implemented/ADR-067-adjust-highlight-strokes-nondestructively.yaml)

### `project-highlight-strokes`

Current decision [ADR-064](implemented/ADR-064-model-editable-highlights-as-strokes.yaml) · [Verification](../../src/durable-objects/document-room.workers.test.ts)

- What happens when a researcher edits or erases part of a multi-stroke project PDF highlight? — Keep one annotation identity with independently identified strokes. Erase the addressed stroke and guard deletion of the final stroke when the annotation has dependents.

History [ADR-064](implemented/ADR-064-model-editable-highlights-as-strokes.yaml)

### `project-history-restore`

Current decision [ADR-061](implemented/ADR-061-preserve-project-revisions-and-milestones.yaml) · [Verification](../../src/durable-objects/document-room.workers.test.ts)

- What does restoring a project revision do to intervening revisions and named milestones? — Restore into a new head revision. Earlier revisions and immutable named milestones remain available.

History [ADR-061](implemented/ADR-061-preserve-project-revisions-and-milestones.yaml)

### `project-map-authority`

Current decision [ADR-108](implemented/ADR-108-host-project-map-as-authoring-mode.yaml) · [src/client/project/project-map-workspace.test.ts](../../src/client/project/project-map-workspace.test.ts) · [src/client/workspace/authoring-mode-tabs.test.ts](../../src/client/workspace/authoring-mode-tabs.test.ts)

- Can the project Map change the manuscript or maintain its own graph data? — Show a read-only Map beside Write, derived from authorized workspace resources. Selecting manuscript source returns to Write.

History [ADR-108](implemented/ADR-108-host-project-map-as-authoring-mode.yaml)

### `project-reference-pdf-discovery`

Current decision [ADR-237](implemented/ADR-237-discover-project-related-pdfs-in-references.yaml) · [Verification](../../src/client/publication/publication-list-panel.test.ts)

- Where does a researcher open papers connected to a project reference? — The Research rail opens a sole authorized paper directly and offers Choose PDF through publication Context when several are linked. Use explicit project relationships and the authorized catalog.

History [ADR-237](implemented/ADR-237-discover-project-related-pdfs-in-references.yaml)

### `public-edit-surface`

Current decision [ADR-152](implemented/ADR-152-use-a-capability-scoped-share-editor.yaml) · [src/views/edit-share.test.ts](../../src/views/edit-share.test.ts) · [src/views/read-only-share.test.ts](../../src/views/read-only-share.test.ts) · [src/api/edit-share.test.ts](../../src/api/edit-share.test.ts)

- What editing surface does a valid project edit capability open? — Use the same source and preview shell as read-only links. Enable revision-checked autosave and presence for edit capabilities and expose only authorized controls.

History [ADR-096](implemented/ADR-096-recover-and-scope-share-links.yaml) → [ADR-152](implemented/ADR-152-use-a-capability-scoped-share-editor.yaml)

### `publication-export-composition`

Current decision [ADR-062](implemented/ADR-062-use-one-source-mapped-export-pipeline.yaml) · [Verification](../../src/domain/publication/export-pipeline.test.ts)

- What makes the LaTeX bundle and PDF agree on the manuscript and its citations? — Resolve the project entry, transclusions, cited references, and assets once into a source-mapped intermediate used for both outputs.

History [ADR-062](implemented/ADR-062-use-one-source-mapped-export-pipeline.yaml)

### `publication-pdf-associations`

Current decision [ADR-054](implemented/ADR-054-model-publication-pdf-associations-explicitly.yaml) · [Verification](../../src/durable-objects/document-room.workers.test.ts)

- How does a publication become associated with a project PDF? — Create an authorized, unique publication/PDF pair in the document room. The relationship is many-to-many, and removing a link preserves both resources.

History [ADR-054](implemented/ADR-054-model-publication-pdf-associations-explicitly.yaml)

### `publication-structured-blocks`

Current decision [ADR-088](implemented/ADR-088-project-structured-publication-markdown.yaml) · [src/domain/publication/publication-structure.test.ts](../../src/domain/publication/publication-structure.test.ts) · [src/domain/publication/export-pipeline.test.ts](../../src/domain/publication/export-pipeline.test.ts)

- How are tables and named footnotes carried into LaTeX and direct PDF exports? — Project supported pipe tables and named footnotes from composed Markdown for both outputs. Preserve fenced code literally and leave unsupported structures as prose.

History [ADR-088](implemented/ADR-088-project-structured-publication-markdown.yaml)

### `quality-gate-order`

Current decision [ADR-009](implemented/ADR-009-split-fast-and-browser-verification.yaml) · [Verification](../../scripts/run-quality-gate.test.mjs)

- In what order do fast checks and browser verification run in the full quality gate? — Run the fast checks first and then Playwright end-to-end verification.

History [ADR-009](implemented/ADR-009-split-fast-and-browser-verification.yaml)

### `quality-gate-progress`

Current decision [ADR-130](implemented/ADR-130-emit-quality-gate-progress.yaml) · [Verification](../../scripts/run-quality-gate.test.mjs)

- How can a developer tell whether a long-running full local gate is still working? — Run phases sequentially with live child output, report each phase and elapsed time, and emit a heartbeat every 30 seconds. Stop on the first failing phase.

History [ADR-130](implemented/ADR-130-emit-quality-gate-progress.yaml)

### `reader-related-pdf-navigation`

Current decision [ADR-238](implemented/ADR-238-navigate-related-pdfs-from-reader.yaml) · [src/client/pdf/pdf-related-papers.test.ts](../../src/client/pdf/pdf-related-papers.test.ts) · [src/client/pdf/pdf-related-papers-control.test.ts](../../src/client/pdf/pdf-related-papers-control.test.ts)

- Which papers appear in the active PDF reader's switching control? — List other authorized PDFs connected to the active paper through the same project reference, grouping by reference. Omit the control when there are no alternatives. Selecting one opens or focuses its resource-keyed Context tab.

History [ADR-238](implemented/ADR-238-navigate-related-pdfs-from-reader.yaml)

### `remembered-editor-target`

Current decision [ADR-118](implemented/ADR-118-render-the-remembered-editor-target.yaml) · [Verification](../../src/client/editor/source-editor-adapter.test.ts)

- How does a toolbar action find its manuscript target after focus leaves the editor? — Keep both ends of the last selection as Yjs-relative positions and resolve them against the current active file before applying the action.

History [ADR-118](implemented/ADR-118-render-the-remembered-editor-target.yaml)

### `required-pr-mutation-verification`

Current decision [ADR-225](implemented/ADR-225-use-instrumented-dry-run-for-required-mutation-ci.yaml) · [Verification](../../scripts/run-ci-mutation.test.mjs)

- What must the required pull-request mutation check prove for a nonempty affected scope? — Run Stryker with --dryRunOnly against the selected scope. Instrument sources and execute covering tests in a clean sandbox. The required job does not execute mutants or produce a score; an empty selection succeeds.

History [ADR-216](implemented/ADR-216-bound-pull-request-mutation-ci.yaml) → [ADR-225](implemented/ADR-225-use-instrumented-dry-run-for-required-mutation-ci.yaml)

### `research-context-resource-tabs`

Current decision [ADR-053](implemented/ADR-053-use-a-tabbed-research-context-pane.yaml) · [Verification](../../src/client/context/research-context.test.ts)

- What happens when a researcher opens the same paper or publication twice in Context? — Focus the existing kind-qualified resource tab. Preview is permanent, and following a resource keeps the other available tabs open.

History [ADR-053](implemented/ADR-053-use-a-tabbed-research-context-pane.yaml)

### `research-corpus-boundary`

Current decision [ADR-227](implemented/ADR-227-extract-research-corpus-service.yaml) · [Verification](../../src/research-corpus/service.test.ts)

- Which research data belongs behind the independently deployable Research Corpus service? — Research Corpus owns reusable source and artifact identities, original representations, provenance and bounded asynchronous extraction. Kirjolab retains manuscripts, membership, project-local aliases, claims and reviews.

History [ADR-227](implemented/ADR-227-extract-research-corpus-service.yaml)

### `research-question-storage`

Current decision [ADR-205](implemented/ADR-205-record-research-questions-in-markdown.yaml) · [Verification](../../src/domain/manuscript/research-questions.test.ts)

- How are research questions, manuscript anchors and claim IDs recorded? — Store each question under a level-two RQ heading in research-questions.md. Labelled list fields hold status, motivation, method, manuscript anchors and stable claim IDs.

History [ADR-205](implemented/ADR-205-record-research-questions-in-markdown.yaml)

### `review-browser-identity`

Current decision [ADR-151](implemented/ADR-151-model-reviews-as-independent-resources.yaml) · [src/worker.test.ts](../../src/worker.test.ts) · [src/api/reviews.workers.test.ts](../../src/api/reviews.workers.test.ts)

- What identifies a live review in its browser route? — Route by stable review ID and independent membership. Resolve legacy workspace-qualified review locations through a bounded migration adapter.

History [ADR-150](implemented/ADR-150-establish-task-oriented-browser-routes.yaml) → [ADR-151](implemented/ADR-151-model-reviews-as-independent-resources.yaml)

### `review-export-modules`

Current decision [ADR-163](implemented/ADR-163-separate-review-export-formatters.yaml) · [Verification](../../src/domain/review/review-export.test.ts)

- How can a caller produce several review export formats from one revision-pinned input? — Use the review-export facade for deterministic JSON, tabular, PRISMA, and ZIP outputs. Individual formatters consume the authority types and package assembly composes their outputs.

History [ADR-163](implemented/ADR-163-separate-review-export-formatters.yaml)

### `review-membership`

Current decision [ADR-151](implemented/ADR-151-model-reviews-as-independent-resources.yaml) · [src/api/reviews.workers.test.ts](../../src/api/reviews.workers.test.ts) · [src/durable-objects/review-resources.workers.test.ts](../../src/durable-objects/review-resources.workers.test.ts)

- Does access to a project grant access to the associated live evidence review? — Authorize membership on the independent review. Linking a project and review grants access to neither side. Publishing material into a project is an explicit revision-pinned operation.

History [ADR-146](implemented/ADR-146-coordinate-project-review-studies.yaml) → [ADR-151](implemented/ADR-151-model-reviews-as-independent-resources.yaml)

### `review-output-revision`

Current decision [ADR-147](implemented/ADR-147-derive-review-outputs-from-evidence.yaml) · [src/domain/review/review-export.test.ts](../../src/domain/review/review-export.test.ts) · [src/domain/publication/export-pipeline.test.ts](../../src/domain/publication/export-pipeline.test.ts)

- Which review data may a manuscript export resolve for a review-derived table or figure? — Derive artifacts from a versioned definition and one exact review revision. Later screening, extraction, or synthesis activity must not silently change a published artifact.

History [ADR-147](implemented/ADR-147-derive-review-outputs-from-evidence.yaml)

### `reviewer-response-storage`

Current decision [ADR-206](implemented/ADR-206-separate-review-responses-from-comments.yaml) · [Verification](../../src/domain/manuscript/reviewer-response.test.ts)

- What is the authoritative record for external review responses? — Keep the response matrix in reviewer-response.md and generate response letters as disposable exports. Collaborative comments remain a separate resource.

History [ADR-206](implemented/ADR-206-separate-review-responses-from-comments.yaml)

### `revision-candidate-scope`

Current decision [ADR-056](implemented/ADR-056-persist-grounded-passage-revisions.yaml) · [Verification](../../src/durable-objects/document-room.workers.test.ts)

- How much manuscript text does an applied revision candidate replace? — Capture the selected passage and revision before requesting a revision. Validate the pending candidate and replace only its current anchored target in a durable Yjs transaction.

History [ADR-050](implemented/ADR-050-use-durable-manuscript-anchors.yaml) → [ADR-056](implemented/ADR-056-persist-grounded-passage-revisions.yaml)

### `scholarly-provider-variants`

Current decision [ADR-103](implemented/ADR-103-compose-metadata-from-several-providers.yaml) · [src/api/reference-library.test.ts](../../src/api/reference-library.test.ts) · [src/durable-objects/reference-library.workers.test.ts](../../src/durable-objects/reference-library.workers.test.ts)

- How many provider versions of one DOI can contribute metadata during reviewed refinement? — Group variants by DOI and allow one to four providers to supply distinct fields. Refetch and verify all selected variants before one atomic update with field-level provenance.

History [ADR-100](implemented/ADR-100-order-reviewed-scholarly-metadata-providers.yaml) → [ADR-103](implemented/ADR-103-compose-metadata-from-several-providers.yaml)

### `scholarly-resource-identity`

Current decision [ADR-036](implemented/ADR-036-model-scholarly-work-as-hypermedia.yaml) · [Verification](../../src/domain/knowledge.test.ts)

- How are scholarly entities and their relationships addressed in the workspace? — Use stable internal resource identities and explicit typed relationships for links such as cites, annotates, and used-in.

History [ADR-036](implemented/ADR-036-model-scholarly-work-as-hypermedia.yaml)

### `searchable-pdf-text`

Current decision [ADR-197](implemented/ADR-197-extract-searchable-pdf-text-server-side.yaml) · [src/artifact-analysis.test.ts](../../src/artifact-analysis.test.ts) · [src/artifact-analysis.workers.test.ts](../../src/artifact-analysis.workers.test.ts)

- When should a private PDF page be sent for server-side OCR? — Extract native text first, rasterizing only pages without meaningful text. Limit each analysis to 200 pages and 40 OCR pages, and store fingerprint-qualified page text labelled native or OCR in the owner's Library.

History [ADR-197](implemented/ADR-197-extract-searchable-pdf-text-server-side.yaml)

### `shared-annotated-pdf-copy`

Current decision [ADR-249](implemented/ADR-249-share-immutable-annotated-pdf-copies.yaml) · [src/api/library-pdf-shares.workers.test.ts](../../src/api/library-pdf-shares.workers.test.ts) · [src/api/library-pdf-shares.test.ts](../../src/api/library-pdf-shares.test.ts)

- Does a shared annotated PDF change when its owner edits annotations later? — Capture a complete bounded snapshot of the saved annotations and store the rendered copy privately. Subsequent edits require a new explicit share. The owner may recover the same URL or revoke access.

History [ADR-249](implemented/ADR-249-share-immutable-annotated-pdf-copies.yaml)

### `source-highlighting`

Current decision [ADR-077](implemented/ADR-077-layer-markdown-editor-highlighting.yaml) · [src/client/editor/markdown-highlighting.test.ts](../../src/client/editor/markdown-highlighting.test.ts) · [src/client/editor/source-editor-adapter.test.ts](../../src/client/editor/source-editor-adapter.test.ts)

- How can Markdown highlighting preserve the browser's native manuscript input? — Keep the textarea as the editable source and derive a scroll-aligned, aria-hidden highlighting layer from its exact text.

History [ADR-077](implemented/ADR-077-layer-markdown-editor-highlighting.yaml)

### `sqlite-migration-ledger`

Current decision [ADR-051](implemented/ADR-051-reconcile-bibtex-and-version-sqlite-migrations.yaml) · [src/durable-objects/migrations.test.ts](../../src/durable-objects/migrations.test.ts) · [src/durable-objects/migrations.workers.test.ts](../../src/durable-objects/migrations.workers.test.ts)

- How does a Durable Object know which SQLite migrations completed? — Run ordered numbered migrations synchronously and commit each migration with its ledger entry in one transaction. A failed migration remains eligible for retry.

History [ADR-051](implemented/ADR-051-reconcile-bibtex-and-version-sqlite-migrations.yaml)

### `stale-comment-reanchoring`

Current decision [ADR-149](implemented/ADR-149-reanchor-stale-comments-explicitly.yaml) · [Verification](../../src/durable-objects/document-room.workers.test.ts)

- How may an open stale manuscript comment acquire a new passage target? — Require an explicit selection and verify its file, excerpt, range, and revision. Update the same comment's selector and record a new project revision atomically.

History [ADR-149](implemented/ADR-149-reanchor-stale-comments-explicitly.yaml)

### `standalone-library`

Current decision [ADR-107](implemented/ADR-107-open-library-without-a-project.yaml) · [src/views/home.test.ts](../../src/views/home.test.ts) · [src/worker.test.ts](../../src/worker.test.ts)

- Which project state loads when a researcher opens the standalone Library? — Load the owner's Library and private reader without opening a project, loading manuscript state, or joining a collaboration socket.

History [ADR-107](implemented/ADR-107-open-library-without-a-project.yaml)

### `standalone-library-tabs`

Current decision [ADR-127](implemented/ADR-127-integrate-library-context-into-the-header.yaml) · [src/views/home-shell-components.test.ts](../../src/views/home-shell-components.test.ts) · [src/views/home.test.ts](../../src/views/home.test.ts)

- Where do open private PDF tabs and their close controls appear in standalone Library mode? — Show Library and its open private PDF tabs once in the global header. Give each document its own labelled close control.

History [ADR-127](implemented/ADR-127-integrate-library-context-into-the-header.yaml)

### `stored-project-templates`

Current decision [ADR-112](implemented/ADR-112-store-sanitized-project-templates.yaml) · [src/domain/project/project-templates.test.ts](../../src/domain/project/project-templates.test.ts) · [src/durable-objects/project-template-catalog.workers.test.ts](../../src/durable-objects/project-template-catalog.workers.test.ts)

- Which data is copied from a personal project template into a new project? — Copy Markdown files, folders, portable bibliography, and publication profile into an independent revision-zero project. Exclude binaries, collaborators, annotations, research data, and history.

History [ADR-112](implemented/ADR-112-store-sanitized-project-templates.yaml)

### `submission-layout`

Current decision [ADR-068](implemented/ADR-068-use-bounded-submission-templates.yaml) · [src/domain/publication/submission-templates.test.ts](../../src/domain/publication/submission-templates.test.ts) · [src/domain/publication/export-pipeline.test.ts](../../src/domain/publication/export-pipeline.test.ts)

- How is submission layout selected for a project's PDF and LaTeX output? — Record a supported submission template and paper size in the publication profile. Both exporters apply the corresponding pinned layout settings.

History [ADR-068](implemented/ADR-068-use-bounded-submission-templates.yaml)

### `svg-project-images`

Current decision [ADR-114](implemented/ADR-114-accept-inert-svg-project-images.yaml) · [Verification](../../src/domain/project/project-files.test.ts)

- Can an author upload an SVG to a project's figures directory? — Accept a bounded inert SVG after validating the entire object. Reject active and external content and serve accepted SVGs under a restrictive sandbox policy.

History [ADR-111](implemented/ADR-111-store-project-images-as-assets.yaml) → [ADR-114](implemented/ADR-114-accept-inert-svg-project-images.yaml)

### `symbol-navigation`

Current decision [ADR-258](implemented/ADR-258-explore-symbols-on-demand.yaml) · [Verification](../../scripts/explore-symbol.test.mjs)

- How can contributors explore declarations and references without mandatory project state? — Run diagnostics:explore live by default. Only diagnostics:index creates a disposable local index. Refresh it on source changes and fall back to live lookup if unavailable.

History [ADR-258](implemented/ADR-258-explore-symbols-on-demand.yaml)

### `vim-input`

Current decision [ADR-078](implemented/ADR-078-add-bounded-vim-textarea-keymap.yaml) · [Verification](../../src/client/editor/vim-keybindings.test.ts)

- How does the optional Vim keymap deliver edits to the collaborative manuscript? — Run a browser-local Normal/Insert/Visual command adapter over the existing textarea. Emit ordinary input events and preserve IME and browser shortcuts.

History [ADR-078](implemented/ADR-078-add-bounded-vim-textarea-keymap.yaml)

### `web-capture-identity`

Current decision [ADR-060](implemented/ADR-060-capture-versioned-web-sources.yaml) · [src/durable-objects/reference-library.workers.test.ts](../../src/durable-objects/reference-library.workers.test.ts) · [src/durable-objects/document-room.workers.test.ts](../../src/durable-objects/document-room.workers.test.ts)

- How are repeated captures of a changing web source represented? — Append immutable, timestamped captures under the same stable source identity. A project pins the exact capture used and can explicitly repin it.

History [ADR-060](implemented/ADR-060-capture-versioned-web-sources.yaml)

### `web-capture-placeholder`

Current decision [ADR-084](implemented/ADR-084-separate-source-capture-from-refinement.yaml) · [Verification](../../src/api/reference-library.test.ts)

- What identifies a newly captured web source when the page provides no usable title? — Use the normalized final URL as a placeholder title and report the missing metadata for later refinement.

History [ADR-084](implemented/ADR-084-separate-source-capture-from-refinement.yaml)

### `worker-health-endpoint`

Current decision [ADR-004](implemented/ADR-004-ship-a-worker-stub.yaml) · [src/api/health.test.ts](../../src/api/health.test.ts) · [src/worker.test.ts](../../src/worker.test.ts)

- How can tooling smoke-test the running Worker? — Request /api/health for a JSON health response.

History [ADR-004](implemented/ADR-004-ship-a-worker-stub.yaml)

### `worker-routing-ownership`

Current decision [ADR-005](implemented/ADR-005-separate-worker-views-and-api.yaml) · [src/worker.test.ts](../../src/worker.test.ts) · [src/api/health.test.ts](../../src/api/health.test.ts) · [src/views/home.test.ts](../../src/views/home.test.ts)

- Where do request routing, API responses, and HTML rendering belong? — Compose requests in src/worker.ts, produce API responses in src/api/, and render HTML in src/views/.

History [ADR-005](implemented/ADR-005-separate-worker-views-and-api.yaml)

### `workers-test-bindings`

Current decision [ADR-209](implemented/ADR-209-keep-workers-runtime-tests-local.yaml) · [Verification](../../scripts/local-development.test.mjs)

- Can Worker-runtime tests open remote preview bindings? — Use local Miniflare bindings with remoteBindings set to false in the Workers Vitest configuration. Exercise remote-only AI through an explicit local test boundary.

History [ADR-209](implemented/ADR-209-keep-workers-runtime-tests-local.yaml)

### `workspace-catalog-ownership`

Current decision [ADR-042](implemented/ADR-042-use-per-owner-workspace-catalogs.yaml) · [Verification](../../src/durable-objects/supporting-objects.workers.test.ts)

- How does an owner discover their workspaces without querying every DocumentRoom? — Keep a bounded discovery catalog in one SQLite-backed WorkspaceCatalog per owner and a separate DocumentRoom for each workspace.

History [ADR-042](implemented/ADR-042-use-per-owner-workspace-catalogs.yaml)

### `workspace-knowledge-graph`

Current decision [ADR-046](implemented/ADR-046-derive-bounded-knowledge-navigation.yaml) · [Verification](../../src/domain/knowledge.test.ts)

- How does the workspace graph identify the endpoints of repeated manuscript citations? — Derive the graph from the authorized workspace snapshot. Deduplicate repeated citations and connect kind-qualified resource IDs.

History [ADR-046](implemented/ADR-046-derive-bounded-knowledge-navigation.yaml)

### `workspace-theme`

Current decision [ADR-091](implemented/ADR-091-use-system-aware-token-themes.yaml) · [Verification](../../src/client/platform/theme.test.ts)

- How does the browser choose and remember the workspace color theme? — Follow the system color scheme by default. A browser-local Light or Dark preference overrides it through shared semantic color tokens.

History [ADR-091](implemented/ADR-091-use-system-aware-token-themes.yaml)

### `workspace-url-state`

Current decision [ADR-116](implemented/ADR-116-project-reconstructible-ui-state-into-workspace-urls.yaml) · [Verification](../../src/client/workspace/workspace-ui-route.test.ts)

- Which workspace navigation state can be restored from a URL? — Encode bounded file, rail, mode, layout, active context, and PDF location. Validate resource identities against authorized snapshots and discard invalid targets.

History [ADR-116](implemented/ADR-116-project-reconstructible-ui-state-into-workspace-urls.yaml)

### `writing-assistant-host`

Current decision [ADR-073](implemented/ADR-073-host-writing-assistant-in-context.yaml) · [Verification](../../src/client/context/research-context.test.ts)

- Where does an author return to the writing assistant after reviewing a candidate? — Keep a unique, permanent Writing assistant tab in Context. Drafting a revision opens a separate candidate review tab.

History [ADR-073](implemented/ADR-073-host-writing-assistant-in-context.yaml)

### `writing-operation-target`

Current decision [ADR-119](implemented/ADR-119-model-writing-as-typed-contextual-operations.yaml) · [Verification](../../src/client/assistant/assistant-operations.test.ts)

- How is the text target chosen before a contextual writing operation calls a model? — Use a nonempty researcher selection first. Otherwise resolve the remembered caret to a sentence, paragraph, section, or insertion point permitted by that operation and preview the target.

History [ADR-119](implemented/ADR-119-model-writing-as-typed-contextual-operations.yaml)

### `zoomed-pdf-page-turns`

Current decision [ADR-167](implemented/ADR-167-turn-zoomed-pdf-pages-at-horizontal-edges.yaml) · [Verification](../../src/client/pdf/pdf-gestures.test.ts)

- When can a horizontal gesture turn a page while a PDF is zoomed above its fitted size? — Pan while the page has content in that direction. At the corresponding edge, allow a qualified swipe or accumulated trackpad gesture to turn one page.

History [ADR-125](implemented/ADR-125-turn-pdf-pages-with-trackpad-gestures.yaml) → [ADR-167](implemented/ADR-167-turn-zoomed-pdf-pages-at-horizontal-edges.yaml)

<!-- adr-rules:end -->

## Rules with other repository sources

<!-- source-rules:start -->

### `agent-skill-baseline`

Current decision [ADR-231](implemented/ADR-231-target-a-compact-agent-skill-baseline.yaml) · [Repository source](../../specs/agent-skills/spec.md)

- What should a repository-local skill retain for capable agents? — Keep Kirjolab-specific invariants, routing, exact commands, authorization and verification requirements. Point to current sources for version-sensitive guidance and remove unused skills and duplicate static reference material.

History [ADR-231](implemented/ADR-231-target-a-compact-agent-skill-baseline.yaml)

### `browser-binder-mutation-scope`

Current decision [ADR-166](implemented/ADR-166-separate-browser-binders-from-mutation-contracts.yaml) · [src/client/review/review-study.test.ts](../../src/client/review/review-study.test.ts) · [stryker.config.mjs](../../stryker.config.mjs)

- When may a DOM binder be excluded from mutation testing? — First extract pure validation, identity, request, and mapping contracts into Node-testable modules and keep them in mutation scope. Use browser tests for the remaining DOM binder.

History [ADR-166](implemented/ADR-166-separate-browser-binders-from-mutation-contracts.yaml)

### `browser-run-installer-override`

Current decision [ADR-224](implemented/ADR-224-override-unused-puppeteer-browser-installer.yaml) · [Repository source](../../package.json)

- Does Cloudflare Puppeteer still need a browser-installer override? — No. Cloudflare Puppeteer 2.0.0 removed its browser-installer dependency, so the November 2026 amendment retired the temporary override. Kirjolab still connects to the managed browser through the runtime entry.

History [ADR-224](implemented/ADR-224-override-unused-puppeteer-browser-installer.yaml)

### `capability-kits`

Current decision [ADR-018](implemented/ADR-018-add-capability-kits.yaml) · [Repository source](../../specs/capability-kits/spec.md)

- How does a downstream project adopt one template capability for the first time? — Use the matching .capabilities/ kit with a manifest, copyable files, package-manager recipes, and validation instructions.

History [ADR-018](implemented/ADR-018-add-capability-kits.yaml)

### `ci-action-pins`

Current decision [ADR-023](implemented/ADR-023-pin-github-actions-to-commit-shas.yaml) · [Repository source](../../.github/workflows/ci.yml)

- What reference should a GitHub Actions uses entry in the CI workflow execute? — Pin each action to its full upstream commit SHA. A trailing comment can identify the human-readable tag.

History [ADR-023](implemented/ADR-023-pin-github-actions-to-commit-shas.yaml)

### `cloudflare-platform-guidance`

Current decision [ADR-212](implemented/ADR-212-use-cloudflare-mcp-as-platform-knowledge.yaml) · [Repository source](../../AGENTS.md)

- Where should maintainers find current Cloudflare platform guidance? — Use the connected Cloudflare MCP for current documentation, API discovery and account operations. Retain focused Worker, Wrangler and Durable Objects skills and add a product-specific skill when Kirjolab adopts that capability.

History [ADR-212](implemented/ADR-212-use-cloudflare-mcp-as-platform-knowledge.yaml)

### `container-dependency-install`

Current decision [ADR-092](implemented/ADR-092-prewarm-agent-ci-dependencies-explicitly.yaml) · [Repository source](../../scripts/run-local-ci.mjs)

- How do parallel local workflow jobs avoid racing on dependency installation? — Prewarm through the fast workflow install step and give concurrent jobs isolated writable dependency views.

History [ADR-027](implemented/ADR-027-lock-local-agent-ci-installs.yaml) → [ADR-031](implemented/ADR-031-use-agent-ci-warm-cache-serialization.yaml) → [ADR-092](implemented/ADR-092-prewarm-agent-ci-dependencies-explicitly.yaml)

### `decision-documentation-threshold`

Current decision [ADR-002](implemented/ADR-002-make-architectural-decisions-explicit.yaml) · [Repository source](../../AGENTS.md)

- Which changes require an ADR in the same change set? — Record a lasting architectural constraint, a choice between credible alternatives, or a decision that supersedes an earlier one.

History [ADR-002](implemented/ADR-002-make-architectural-decisions-explicit.yaml)

### `decision-lifecycle`

Current decision [ADR-021](implemented/ADR-021-add-accepted-adr-state.yaml) · [Repository source](README.md)

- Where does an approved decision belong while its implementation is incomplete? — Keep the ADR in docs/adrs/accepted/ until the repository implements it, then move it to implemented/.

History [ADR-021](implemented/ADR-021-add-accepted-adr-state.yaml)

### `feature-spec-completion`

Current decision [ADR-003](implemented/ADR-003-require-spec-updates-and-high-coverage.yaml) · [Repository source](../../AGENTS.md)

- What documentation accompanies a change to feature behavior, workflow, contracts, or regression guardrails? — Create or update the relevant feature-domain spec in the same change set.

History [ADR-003](implemented/ADR-003-require-spec-updates-and-high-coverage.yaml)

### `feature-style-location`

Current decision [ADR-202](implemented/ADR-202-colocate-bounded-feature-styles.yaml) · [Repository source](../../src/tailwind-input.css)

- Where should a bounded feature stylesheet live? — Keep bounded feature styles beside their owner in src/client/. Shared foundations and cross-feature structure stay in src/ui/, assembled by src/tailwind-input.css.

History [ADR-006](implemented/ADR-006-adopt-tailwind-for-starter-ui.yaml) → [ADR-202](implemented/ADR-202-colocate-bounded-feature-styles.yaml)

### `focused-engineering-skills`

Current decision [ADR-217](implemented/ADR-217-vendor-focused-engineering-quality-skills.yaml) · [Repository source](../../specs/agent-skills/spec.md)

- Which skill checks changed logic, which reviews its tests and which investigates a failure? — Use correctness-review for behavioral defects, test-review for regression coverage and debug for observed failures. Keep review as the broader merge-readiness pass.

History [ADR-217](implemented/ADR-217-vendor-focused-engineering-quality-skills.yaml)

### `incremental-static-mutants`

Current decision [ADR-098](implemented/ADR-098-ignore-static-mutants-locally.yaml) · [Repository source](../../package.json)

- Does the explicit local incremental mutation run test static mutants? — Skip static mutants in the incremental run. Explicit full audits include them.

History [ADR-098](implemented/ADR-098-ignore-static-mutants-locally.yaml)

### `lit-component-ownership`

Current decision [ADR-172](implemented/ADR-172-use-lit-for-bounded-reactive-components.yaml) · [Repository source](../../ARCHITECTURE.md)

- What belongs inside a reactive Lit component? — A component may own rendering, events and a request whose entire lifecycle serves its local interaction. The application coordinator owns shared navigation, project refresh and cross-feature workflows.

History [ADR-172](implemented/ADR-172-use-lit-for-bounded-reactive-components.yaml)

### `local-ci-command`

Current decision [ADR-148](implemented/ADR-148-prefer-native-local-ci.yaml) · [package.json](../../package.json) · [scripts/run-quality-gate.test.mjs](../../scripts/run-quality-gate.test.mjs)

- What does npm run ci:local execute for routine readiness? — Run the full native quality gate on the host. The container workflow remains a separate, explicit parity check.

History [ADR-072](implemented/ADR-072-report-local-ci-progress.yaml) → [ADR-148](implemented/ADR-148-prefer-native-local-ci.yaml)

### `local-ci-container-interface`

Current decision [ADR-232](implemented/ADR-232-adopt-local-ci-canonical-interface.yaml) · [package.json](../../package.json) · [.env.local-ci.example](../../.env.local-ci.example)

- Which command runs optional Local CI container parity and which environment names configure it? — Use npm run ci:local:container with the pinned run-local-ci package and local-ci executable. Configure overrides via .env.local-ci and LOCAL\_CI\_\*; retain native npm run ci:local for the default baseline.

History [ADR-232](implemented/ADR-232-adopt-local-ci-canonical-interface.yaml)

### `local-ci-readiness-scope`

Current decision [ADR-025](implemented/ADR-025-skip-agent-ci-for-docs-only-changes.yaml) · [Repository source](../../AGENTS.md)

- When is local CI required for a ready change? — Documentation-only edits may use targeted checks. Run the full baseline when source, tests, executable configuration, generated artifacts, or package metadata change.

History [ADR-019](implemented/ADR-019-tighten-agent-workflow-guardrails.yaml) → [ADR-025](implemented/ADR-025-skip-agent-ci-for-docs-only-changes.yaml)

### `local-container-mutation-job`

Current decision [ADR-030](implemented/ADR-030-reserve-full-mutation-ci-for-github.yaml) · [Repository source](../../.github/workflows/ci.yml)

- Should the local container workflow execute the hosted quality-mutation job? — Restrict the mutation workflow job to GitHub. Local container runs cover the fast and browser jobs.

History [ADR-030](implemented/ADR-030-reserve-full-mutation-ci-for-github.yaml)

### `local-platform`

Current decision [ADR-012](implemented/ADR-012-constrain-local-tooling-to-macos.yaml) · [Repository source](../../AGENTS.md)

- Which host does the repository support for local development and local CI? — Use macOS as the local development and verification baseline.

History [ADR-012](implemented/ADR-012-constrain-local-tooling-to-macos.yaml)

### `member-reference-pdf-access`

Current decision [ADR-155](implemented/ADR-155-authorize-linked-pdfs-by-project-membership.yaml) · [Repository source](../../src/worker.e2e.ts)

- When may an authenticated project member read a PDF attached to the project owner's linked Library reference? — Require current project membership, the project's link to the reference UUID, and the current artifact attachment. Manuscript bearer links grant no access to these PDFs.

History [ADR-059](implemented/ADR-059-separate-private-research-from-projects.yaml) → [ADR-155](implemented/ADR-155-authorize-linked-pdfs-by-project-membership.yaml)

### `mutation-worker-concurrency`

Current decision [ADR-029](implemented/ADR-029-use-relative-stryker-concurrency.yaml) · [Repository source](../../stryker.config.mjs)

- How is Stryker worker concurrency sized on different hosts? — Set concurrency to 50% of available logical parallelism.

History [ADR-029](implemented/ADR-029-use-relative-stryker-concurrency.yaml)

### `node-runtime-baseline`

Current decision [ADR-011](implemented/ADR-011-upgrade-runtime-baseline-to-node-24.yaml) · [package.json](../../package.json) · [.nvmrc](../../.nvmrc)

- Which file sets the Node runtime version for development and CI? — Use the exact Node 24 engines.node version in package.json and mirror it in .nvmrc for nvm users.

History [ADR-011](implemented/ADR-011-upgrade-runtime-baseline-to-node-24.yaml)

### `package-manager`

Current decision [ADR-015](implemented/ADR-015-relax-npm-version-enforcement.yaml) · [package.json](../../package.json) · [.github/workflows/ci.yml](../../.github/workflows/ci.yml)

- Which package manager and version constraint should contributors use? — Use npm 11 with the &gt;=11 &lt;12 engine range. CI uses the npm bundled with the configured Node runtime.

History [ADR-010](implemented/ADR-010-adopt-pnpm-for-package-management.yaml) → [ADR-013](implemented/ADR-013-return-to-npm-for-agent-ci-compatibility.yaml) → [ADR-015](implemented/ADR-015-relax-npm-version-enforcement.yaml)

### `prettier-cache`

Current decision [ADR-094](implemented/ADR-094-cache-prettier-checks-by-content.yaml) · [Repository source](../../package.json)

- How may local Prettier checks reuse earlier results? — Cache checks by file content in the ignored .cache/prettier location. A missing cache triggers a cold check.

History [ADR-094](implemented/ADR-094-cache-prettier-checks-by-content.yaml)

### `prettier-owned-files`

Current decision [ADR-093](implemented/ADR-093-scope-prettier-to-owned-files.yaml) · [Repository source](../../.prettierignore)

- Which skill files belong to the repository's formatting baseline? — Check project-owned skill entrypoints. Exclude the vendored GitHub skills and upstream reference snapshots from Prettier.

History [ADR-093](implemented/ADR-093-scope-prettier-to-owned-files.yaml)

### `private-package-promotion`

Current decision [ADR-186](implemented/ADR-186-promote-source-modules-through-evidence-gates.yaml) · [Repository source](../../ARCHITECTURE.md)

- When can a source-local capability become a private package? — Require independent consumption, a distinct build or runtime need, a small typed API, demonstrated duplication or dependency leakage, tested consumers and measured cost. Record the owner, compatibility policy and reversal path in an ADR.

History [ADR-186](implemented/ADR-186-promote-source-modules-through-evidence-gates.yaml)

### `production-manuscript-editor`

Current decision [ADR-182](implemented/ADR-182-retain-native-editor-after-codemirror-spike.yaml) · [scripts/run-codemirror-parity-spike.mjs](../../scripts/run-codemirror-parity-spike.mjs) · [specs/editor-syntax-highlighting/spec.md](../../specs/editor-syntax-highlighting/spec.md)

- Which editor receives production manuscript input after the CodeMirror spike? — Retain the native textarea. Keep CodeMirror, Yjs and Vim spike adapters development-only, outside the offline shell.

History [ADR-182](implemented/ADR-182-retain-native-editor-after-codemirror-spike.yaml)

### `project-pdf-library-owner`

Current decision [ADR-239](implemented/ADR-239-link-member-library-sources-to-project-references.yaml) · [src/durable-objects/document-room.workers.test.ts](../../src/durable-objects/document-room.workers.test.ts) · [src/worker.e2e.ts](../../src/worker.e2e.ts)

- Whose private Library may supply the PDFs attached to a linked project publication? — The project owner's Library can supply its linked reference. A member can also explicitly link their own private source to a project publication, granting authenticated project members access to its PDFs.

History [ADR-155](implemented/ADR-155-authorize-linked-pdfs-by-project-membership.yaml) → [ADR-239](implemented/ADR-239-link-member-library-sources-to-project-references.yaml)

### `project-rail-width`

Current decision [ADR-160](implemented/ADR-160-resize-the-desktop-project-rail.yaml) · [src/client/workspace/workspace-layout-sizing.test.ts](../../src/client/workspace/workspace-layout-sizing.test.ts) · [src/client/workspace/workspace-layout-control.ts](../../src/client/workspace/workspace-layout-control.ts) · [src/ui/workspace.css](../../src/ui/workspace.css)

- Where is the desktop project rail width stored and how is it bounded? — Use one browser-local preference across projects and keep collapse independent. The default is 17rem. The resize control stores 208–384 CSS pixels (13–24rem at a 16px root) and contracts the available width to preserve pane minimums.

History [ADR-160](implemented/ADR-160-resize-the-desktop-project-rail.yaml)

### `protected-main-checks`

Current decision [ADR-213](implemented/ADR-213-protect-main-with-authoritative-ci.yaml) · [Repository source](../../specs/quality-gate/spec.md)

- Which checks and review conditions protect main? — Require an up-to-date pull request with resolved conversations and successful quality-fast, quality-browser and quality-mutation checks from GitHub Actions. Enforce the rule for administrators and disallow force pushes and deletion.

History [ADR-213](implemented/ADR-213-protect-main-with-authoritative-ci.yaml)

### `readme-screenshot`

Current decision [ADR-070](implemented/ADR-070-remove-the-readme-screenshot.yaml) · [Repository source](../../specs/readme-docs/spec.md)

- How is the template README screenshot maintained? — Remove the README application image and committed asset. Document any future return of the image explicitly.

History [ADR-007](implemented/ADR-007-avoid-screenshot-tooling-in-the-template.yaml) → [ADR-008](implemented/ADR-008-allow-static-readme-screenshots-without-tooling.yaml) → [ADR-016](implemented/ADR-016-allow-lightweight-local-readme-screenshot-tooling.yaml) → [ADR-020](implemented/ADR-020-keep-readme-screenshot-refresh-manual.yaml) → [ADR-070](implemented/ADR-070-remove-the-readme-screenshot.yaml)

### `reference-library-contract-imports`

Current decision [ADR-179](implemented/ADR-179-decompose-reference-library-contracts.yaml) · [Repository source](../../src/domain/reference-library.ts)

- Which reference-library contracts should new consumers import? — Import the narrow source-local module for the capability. The existing reference-library facade re-exports public contracts for older callers.

History [ADR-179](implemented/ADR-179-decompose-reference-library-contracts.yaml)

### `source-capability-layout`

Current decision [ADR-198](implemented/ADR-198-organize-source-by-capability.yaml) · [Repository source](../../ARCHITECTURE.md)

- Where should browser entry points and feature implementation modules live? — Keep app.ts, review-app.ts and service-worker.ts at the client root. Group feature implementations and colocated tests in shallow product directories and reserve app, platform and integrations for their documented roles.

History [ADR-198](implemented/ADR-198-organize-source-by-capability.yaml)

### `source-coverage-gate`

Current decision [ADR-003](implemented/ADR-003-require-spec-updates-and-high-coverage.yaml) · [Repository source](../../scripts/run-coverage-gate.mjs)

- What verification does the baseline require when the repository contains runtime source? — Require automated unit coverage for src/ and enforce high coverage thresholds before the change is ready.

History [ADR-003](implemented/ADR-003-require-spec-updates-and-high-coverage.yaml)

### `specification-and-tdd-skills`

Current decision [ADR-219](implemented/ADR-219-adopt-local-spec-and-tdd-skills.yaml) · [.codex/skills/to-spec/SKILL.md](../../.codex/skills/to-spec/SKILL.md) · [.codex/skills/tdd/SKILL.md](../../.codex/skills/tdd/SKILL.md)

- When should contributors invoke to-spec and TDD? — Use to-spec on explicit request to capture settled decisions in the owning domain spec. Use TDD for observable runtime behavior or regressions at a stable public seam, in focused red-green slices.

History [ADR-219](implemented/ADR-219-adopt-local-spec-and-tdd-skills.yaml)

### `tablet-workspace-surfaces`

Current decision [ADR-199](implemented/ADR-199-prioritize-workspace-surfaces-on-tablets.yaml) · [src/worker.e2e.ts](../../src/worker.e2e.ts) · [src/ui/workspace.css](../../src/ui/workspace.css)

- What does tablet landscape Split mode show before the three-column breakpoint? — Show authoring and Context side by side and omit the project rail in Split. Editor + navigation explicitly shows the rail. The simultaneous rail, authoring and Context layout begins at 90rem.

History [ADR-199](implemented/ADR-199-prioritize-workspace-surfaces-on-tablets.yaml)

### `template-update-packs`

Current decision [ADR-032](implemented/ADR-032-add-template-update-packs.yaml) · [Repository source](../../specs/template-updates/spec.md)

- How are later template maintenance changes delivered to adopters? — Publish update metadata, migration guidance, and a focused patch in .template/updates/. Record applied IDs and verified baseline provenance in the adopting project.

History [ADR-032](implemented/ADR-032-add-template-update-packs.yaml)

### `typescript-checking`

Current decision [ADR-034](implemented/ADR-034-adopt-typescript-7-typechecking.yaml) · [Repository source](../../package.json)

- How can the project type-check with TypeScript 7 while tools still import the TypeScript 6 compiler API? — Run the TypeScript 7 binary for project checks and keep the TypeScript 6 compatibility package under the typescript dependency name.

History [ADR-034](implemented/ADR-034-adopt-typescript-7-typechecking.yaml)

### `wayfinding-record`

Current decision [ADR-218](implemented/ADR-218-adopt-repository-local-wayfinding.yaml) · [Repository source](../../.codex/skills/wayfinder/SKILL.md)

- When should an uncertain initiative get a wayfinding map, and where does it live? — On explicit request, keep one temporary docs/wayfinding/&lt;effort&gt;.md map per uncertain initiative. Promote settled constraints to architecture documents and feature behavior to its spec.

History [ADR-218](implemented/ADR-218-adopt-repository-local-wayfinding.yaml)

### `worker-inline-script-policy`

Current decision [ADR-024](implemented/ADR-024-disallow-inline-client-code-in-worker-views.yaml) · [Repository source](../../scripts/assert-no-worker-client-scripts.mjs)

- How should Worker-rendered HTML attach executable client behavior? — Serve typed client modules through explicit assets. The fast gate rejects inline scripts, event attributes, and javascript: URLs in Worker views.

History [ADR-024](implemented/ADR-024-disallow-inline-client-code-in-worker-views.yaml)

<!-- source-rules:end -->
