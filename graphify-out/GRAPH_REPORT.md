# Graph Report - .  (2026-12-03)

## Corpus Check
- Large corpus: 206 files · ~1,274,585 words. Semantic extraction will be expensive (many Claude tokens). Consider running on a subfolder.

## Summary
- 171 nodes · 647 edges · 14 communities (11 shown, 3 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 24 edges (avg confidence: 0.53)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Community 0
- Community 1
- Community 2
- Community 3
- Community 4
- Community 5
- Community 6
- Community 7
- Community 8
- Community 9
- Community 11
- Community 12
- Community 13

## God Nodes (most connected - your core abstractions)
1. `h()` - 44 edges
2. `get()` - 34 edges
3. `ic()` - 28 edges
4. `toast()` - 22 edges
5. `listEl()` - 22 edges
6. `dashboardView()` - 19 edges
7. `openHistory()` - 19 edges
8. `imagesEl()` - 18 edges
9. `openFocus()` - 17 edges
10. `showUnlock()` - 16 edges

## Surprising Connections (you probably didn't know these)
- `openHistory()` --indirect_call--> `show()`  [INFERRED]
  admin/admin.js → admin-old/admin.js
- `openHistory()` --indirect_call--> `restore()`  [INFERRED]
  admin/admin.js → admin-old/admin.js

## Import Cycles
- None detected.

## Communities (14 total, 3 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.17
Nodes (29): armIdle(), busy(), bytesToB64(), changed(), cropPreview(), deriveKey(), el(), explain() (+21 more)

### Community 1 - "Community 1"
Cohesion: 0.24
Nodes (28): addUpload(), announce(), dropTarget(), fieldEl(), fieldShell(), fileEl(), findItemTitle(), get() (+20 more)

### Community 2 - "Community 2"
Cohesion: 0.25
Nodes (27): append(), authArt(), boot(), buildPreview(), buildSide(), bumpIdle(), h(), ic() (+19 more)

### Community 3 - "Community 3"
Cohesion: 0.14
Nodes (17): allErrors(), blankItem(), debounce(), deriveKey(), loadBitmap(), onFrameMessage(), open(), previewGoTo() (+9 more)

### Community 4 - "Community 4"
Cohesion: 0.16
Nodes (19): allFields(), applyFocus(), changedSecs(), changes(), closeFullPreview(), dashboardView(), fieldBlocks(), fitFrames() (+11 more)

### Community 5 - "Community 5"
Cohesion: 0.31
Nodes (9): commitMessage(), commitOnce(), fetchCommits(), fetchContent(), gh(), renderMain(), save(), usedPaths() (+1 more)

### Community 6 - "Community 6"
Cohesion: 0.36
Nodes (8): changed(), clear(), clearDraft(), confirmBox(), discard(), markChanged(), offerOldDraft(), snapshot()

### Community 7 - "Community 7"
Cohesion: 0.53
Nodes (3): fixAll(), fixImg(), watch()

### Community 8 - "Community 8"
Cohesion: 0.40
Nodes (5): addFileUpload(), del(), maxMBOf(), put(), tx()

### Community 9 - "Community 9"
Cohesion: 0.50
Nodes (4): findField(), goToField(), searchIndex(), showErrors()

## Knowledge Gaps
- **2 isolated node(s):** `PALETTES`, `SHELL`
  These have ≤1 connection - possible missing edges or undocumented components.
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `openHistory()` connect `Community 4` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 5`, `Community 6`, `Community 9`?**
  _High betweenness centrality (0.298) - this node is a cross-community bridge._
- **Why does `restore()` connect `Community 0` to `Community 4`?**
  _High betweenness centrality (0.167) - this node is a cross-community bridge._
- **Why does `show()` connect `Community 0` to `Community 4`?**
  _High betweenness centrality (0.114) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `listEl()` (e.g. with `open()` and `tx()`) actually correct?**
  _`listEl()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PALETTES`, `SHELL` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 3` be split into smaller, more focused modules?**
  _Cohesion score 0.1368421052631579 - nodes in this community are weakly interconnected._