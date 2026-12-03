# ADR-008 · Large binary assets and Git LFS

- **Status:** accepted (binding), with a **storage caveat recorded honestly**
- **Date:** 2026-12-03

## Context

`Moonlight.glb` is 19.2 MB and `e02/Northwatch.glb` is 48.0 MB, both already on
`main` as plain Git objects. LFS was never configured. The E10 brief's assets will
grow, and a 48 MB binary in normal Git makes every clone slow forever.

## Decision

1. New E10 GLBs over 10 MB are tracked with Git LFS.
2. `.gitattributes` adds `e10/assets/*.glb filter=lfs diff=lfs merge=lfs -text`.
3. **No history rewriting, no migration of E01/E02.** Their files stay as they
   are.
4. Source, tests, ADRs, the register and small preview images stay in normal Git.
5. `git check-attr` is the verification: the attribute must resolve to `lfs`.
6. If LFS quota or availability is not confirmed, **do not** quietly commit
   another large binary: report the storage block and hold the artifact locally.

## Actual state in this environment

| Check | Result |
| --- | --- |
| `git check-attr filter e10/assets/*.glb` | `filter: lfs` (attribute resolves) |
| `git lfs version` | **not installed** — `git: 'lfs' is not a git command` |
| `apt-get install git-lfs` | package not available in this sandbox |
| LFS quota | cannot be queried without the client |
| Room 1 GLB size | 6,571,264 bytes (6.57 MB / 6.27 MiB) — **under** the 10 MB line |
| Room 2 GLB size | 933,480 bytes (0.93 MB / 0.89 MiB) — **under** the 10 MB line |

Neither room crosses the 10 MB threshold. Room 1 and Room 2 are now included
in the active branch PR for independent review; neither is merged or released.
The attribute is in place for the first asset that crosses 10 MB.

**Storage block for the future:** the first E10 asset over 10 MB cannot be
committed from this sandbox in an LFS-clean way, because the LFS client and quota
cannot be verified here. When that asset appears, the plan is: build it, hold it
locally, report the block, and let the project lead approve an LFS-enabled
environment before the commit.

## Compliance evidence

```
$ git check-attr -a e10/assets/e10-pink-teddy-house-room-01-living-room-v001.glb
... diff: lfs
... merge: lfs
... text: unset
... filter: lfs
```

`.gitattributes` is committed on the session branch and `git check-attr` reports
the LFS filter. The current Room 1 artifact is below the threshold, so it remains
a normal Git blob. E01/E02 GLBs were not migrated or rewritten; the final E02
rebuild and E01 structure test are part of the regression run. At the time of
this ADR's checkpoint, no push was made for the current correction; the later
user request explicitly authorizes a normal branch push and PR for independent
review only.
