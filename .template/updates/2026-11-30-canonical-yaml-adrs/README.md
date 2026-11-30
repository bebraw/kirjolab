# Store canonical ADRs in YAML

Use this pack to migrate an existing Markdown decision log to one YAML file per ADR. Keep the project's decision IDs, lifecycle directories, prose, relationships and editorial index summaries. The patch adapts the previous Kirjolab registry validator and its fixtures. The template migration tool converts the receiving project's own decisions. [Kirjolab decision](../../../docs/adrs/implemented/ADR-257-store-canonical-yaml-decisions.yaml)

## Apply

From the receiving repository, prepare the pinned migration tool in a temporary checkout with its own locked dependencies. [Upstream migration contract](https://github.com/bebraw/vibe-template/blob/24320f20db6a2bada7d35eec4ec7a0a2c93146fd/specs/adr-rules/spec.md)

```sh
TEMPLATE_DIR=$(mktemp -d)
git clone --no-checkout https://github.com/bebraw/vibe-template.git "$TEMPLATE_DIR"
git -C "$TEMPLATE_DIR" checkout --detach 24320f20db6a2bada7d35eec4ec7a0a2c93146fd
nvm install "$(cat "$TEMPLATE_DIR/.nvmrc")"
npm --prefix "$TEMPLATE_DIR" ci
node "$TEMPLATE_DIR/scripts/migrate-adrs.mjs"
```

1. Review the preview against the receiving repository's ADR inventory. If the converter reports an unsupported local convention, map its metadata to the upstream schema and preserve additional editorial notes in the Markdown prose fields. Keep a committed baseline for comparison.
2. Run `node "$TEMPLATE_DIR/scripts/migrate-adrs.mjs" --write` on the reviewed checkout. Inspect the resulting diff, including links in the human-maintained index, specs and update manifests. Check external links to historical revisions still target their original files.
3. Inspect `patch.diff` and use `git apply --check` before applying it. The guard reads YAML with the repository's existing Prettier YAML plugin. Keep the registry check in the existing gate and update the local contributor instructions and proposal template.
4. To publish queryable rules, define the receiving project's own questions and choices in `docs/adrs/project-rules.yaml`. Add revisions to the corresponding YAML decisions. Identify the preceding decision with `replaces` when a policy changes and cite evidence for each current answer. Place the upstream index markers around the generated rule section, then run `node "$TEMPLATE_DIR/scripts/adr-rules.mjs" --write-index`. Kirjolab's replay also handles rules evidenced by repository policies and workflows. [Decision log and replay guide](../../../docs/adrs/README.md)

## Fallback

If the patch does not match the local guard, port its checks to the existing validation entry point. Retain filename and ID agreement, lifecycle placement, dated decisions, unique IDs, resolvable relationships and exactly one index row per decision. Compare each migrated decision with the original Markdown, including amended and superseded records.

## Verify

Run `node "$TEMPLATE_DIR/scripts/adr-rules.mjs" --check` to validate the portable records and their generated rule section. Run the receiving project's registry tests and quality gate with its pinned toolchain. Record this pack's ID once the migration passes.
