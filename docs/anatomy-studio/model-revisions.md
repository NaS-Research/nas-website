# Studio model revisions

Run from a fresh, clean checkout of current production main with project dependencies (Node 24, Git and sharp). Include the tracked Studio GLBs and thumbnails when using sparse checkout. Keep handoffs, logs, receipts and source art outside the repository. Never run from a mixed deployment checkout.

## Plan and review

```sh
node --test scripts/tests/studio-release.test.mjs
node scripts/studio-release.mjs verify "$id"
node scripts/studio-release.mjs replace "$id" --handoff "$handoff"
node scripts/studio-release.mjs rollback "$id" --tested "$testedPairId"
node scripts/studio-release.mjs unpublish "$id"
node scripts/studio-release.mjs restore "$id"
```

Choose one operation. The default prints a plan and leaves the checkout unchanged. Verify reads the full public CloudFront GLB and checks the local model, WebP and registry. Save the pairId with your successful browser QA receipt. Use that ID for rollback. Use only a previously tested pair. A history row identifies bytes and does not establish human approval.

For a replacement, supply the reviewed Model Lab Website handoff.json. Its registry needs id, sourceSHA256, bytes, deliveryURL and posterPath. webFilesOnly.glb and webFilesOnly.poster each need path, contentType, bytes and sha256. Include glb.proposedObjectKey. Paths resolve relative to the handoff. Confirm the visual match, usage rights, size budget, labels, lighting, disclosures and teaching content independently. Hash checks cannot establish those facts. Only two approved web derivatives can be staged.

This workflow targets independently listed, single GLBs with a matching local WebP. It requires the Studio nas and library-thumbnails directories, slug plus first 16 SHA characters on both local names, and the full SHA in the CDN key. Remote-only or custom deliveries, multi-part assets, default or linked views require coordinated review. Unpublish and restore are Studio catalog actions. Check the dependency audit and any independent links, hard-coded tests or embedded experiences before release. Stop if removing a dependency would break another surface.

## Stage locally

Repeat the chosen command with the printed plan digest, for example

```sh
node scripts/studio-release.mjs replace "$id" --handoff "$handoff" --stage "$plan"
git diff --cached --stat
git diff --cached --check
```

The digest binds the current commit and proposed files. The tool applies one checked binary patch to the local worktree and index. A changed input or revision requires a new plan. Keep the full staged set together, including the pair ledger. Never cherry-pick just the model, just the poster or just a registry file. No command in the tool uploads, deletes, commits or deploys.

Exercise /institute/3d-studio?model=SLUG and library search in the normal guarded local preview on desktop and phone. Inspect network bytes, matching thumbnail, discovery image, camera, reset, links and unrelated models. For unpublish, confirm absence from the registry, search, metadata and sitemap. The direct page should say the model is unavailable and link to the library. Restore reverses just those exclusions. Neither operation removes public files, invalidates caches or revokes direct access. Treat sensitive-file removal separately.

## Authorized release only

For a newly approved pair, use the existing terminal uploader with the plan's after.path and after.key. Use after.sha for the checksum, independently of the file on disk. Confirm the correct account and role first. The poster ships in the same website commit as the fallback GLB. Do not put posters in the dedicated GLB bucket path.

```sh
aws sts get-caller-identity --profile nas-3d-studio
checksum=$(printf '%s' "$sha" | xxd -r -p | openssl base64 -A)
aws s3api put-object --profile nas-3d-studio --region us-east-1 \
  --expected-bucket-owner "$approvedAccount" --bucket nasresearch-3d-studio-pilot \
  --key "$key" --body "public$path" --if-none-match '*' \
  --content-type model/gltf-binary --cache-control public,max-age=31536000,immutable \
  --checksum-algorithm SHA256 --checksum-sha256 "$checksum"
aws s3api get-object --profile nas-3d-studio --region us-east-1 \
  --expected-bucket-owner "$approvedAccount" --bucket nasresearch-3d-studio-pilot \
  --key "$key" --checksum-mode ENABLED "$freshReadbackPath"
cmp "public$path" "$freshReadbackPath"
node scripts/studio-release.mjs verify "$id"
```

Use a fresh private readback destination. On an existing key or interrupted upload, check the existing bytes first. Never overwrite or bypass denial. Stop on mismatch. Rollback and restore use preserved objects, with no new upload. Verify the prior pair again before publishing.

Commit only the reviewed staged set. Fetch main again and check that the commit parent is still the planned revision. If main advanced, rebuild the plan from latest main and repeat review. Use the standard fast-forward GitHub and Netlify flow, never force. Confirm the actual public route, SHA of the served poster and CDN GLB, metadata, search and both viewport checks after deployment. Save the release commit, tested pair ID and results. For a mistake, use rollback or unpublish from current main rather than reverting unrelated work.
