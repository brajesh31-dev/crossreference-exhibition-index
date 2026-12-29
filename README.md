# Crossreference Exhibition Index

![Original abstract cross-index cover](site/art/cover.svg)

A fictional graphic exhibition archive with eight independently drawn original specimens and a functional bidirectional label index. The categories are invented editorial descriptors, not real material, artist, person or event records.

## The catalogue

| Specimen | Medium labels | Form labels | Tone labels |
| --- | --- | --- | --- |
| Ember arc | ink, cut | arc, stripe | warm |
| Lattice tide | ink | grid, stripe | cool |
| Notch paper | cut | grid | warm, mono |
| Silent orbit | pencil | arc | cool, mono |
| Veil line | ink, pencil | stripe | mono |
| Mosaic inlet | cut, pencil | grid, arc | warm, cool |
| Near line | pencil | stripe | warm, mono |
| Open gate | ink, cut | arc, grid | cool |

[Home](site/index.html), [Gallery](site/work.html), [Cross-index](site/index-bench.html), [Method](site/method.html), [Studio](site/studio.html), [Privacy](site/privacy.html). [Model](docs/MODEL.md), [Design](docs/DESIGN.md), [Accessibility](docs/ACCESSIBILITY.md), [Testing](docs/TESTING.md), [Security](SECURITY.md), [Contributing](CONTRIBUTING.md), [Support](SUPPORT.md).

## Actual query instrument

Nine fixed checkbox labels across three facets: medium ink/cut/pencil; form arc/grid/stripe; tone warm/cool/mono. Native mode selects union (any active label per facet) or intersection (all active labels per facet). Every nonempty facet is ANDed with the others. No tags means every specimen. For each label count, disregard its own entire facet and constrain only other applied facets, then count eligible specimens containing the one label. These excluded-facet counts describe single-label availability, not a promise that adding a label to an intersection cannot reduce results.

```text
nine draft checkboxes + union / intersection
                     ↓ Apply
       AND of qualifying nonempty facet sets
              ↙                      ↘
       exact filtered plates      contextual counts
                                 (omit current facet)

selected plate → common labels with every other plate
                     ↓
          descending overlap count, stable catalogue tie
                     ↓
      related entries with explicit common labels and score
```

Opening all eight, each single label count4. Apply ink/cut + arc in union: Ember, Mosaic, Gate; contextual counts medium2/3/2, form3/4/3, tone2/2/0. Intersection of the same tags: Ember, Gate; counts2/3/2,2/1/1,1/1/0. Add mono and intersection yields zero matches, but selected specimen remains available because related selection is independent. Inspect Open Gate; Mosaic Inlet scores4 shared cut/arc/grid/cool. Choosing related Mosaic updates selection, not filters. Every related score is exact shared label count, excluding self and zero-score entries; ties preserve fixed catalogue order.

Apply snapshots changed normalized filters (history capped32); Undo restores previous filters but retains selected specimen. Reset restores all filters and Ember selection. A gallery link may select a specimen using a known hash; it does not apply filters.

## Run and verify

Serve site/ with static files and ES module MIME. Node24 npm test exhausts 512 tag subsets × two modes = 1024 settings, comparing an independent bitset oracle for exact filtered IDs and 9,216 contextual counts, plus independent pairwise shared-label matrix and stable order, normalization, copy and history. Actual V8 candidate model tests passed. The separate native browser fixture checks actual result IDs, all nine counts, draft and intersection/union, selected and related links/ranking, empty result, Undo/Reset, original art, responsive overflow and custom404 over four widths × two motion preferences. Actual hosted and independent public verification is recorded below.

No account, private collection, actual people, events, material claim, external runtime, audio, sale or transaction. No license, package or separate release granted.

## Verified results · 29 December 2026

- [Pages run 52502808425](https://github.com/brajesh31-dev/crossreference-exhibition-index/actions/runs/52502808425): all three Node suites passed, exhaustive 1,024 filter settings and 9,216 excluded-facet counts, independent shared-label matrix and history; actual Chromium browser matrix, artifact and deployment passed. Separate verification of exact published model checked another 10,248 assertions for ordered IDs, contextual counts and related scores/ties.
- [CodeQL run 52502808260](https://github.com/brajesh31-dev/crossreference-exhibition-index/actions/runs/52502808260): JavaScript/TypeScript and Actions analyses successfully uploaded; actual log reports 4/4 JavaScript and 2/2 Actions, with Actions invocation separately 2/2.
- Independent [live cross-index](https://brajesh31-dev.github.io/crossreference-exhibition-index/index-bench.html): default 8/8; checking ink/cut/arc preserved applied default until Apply. Union 3/8 and counts 2,3,2 / 3,4,3 / 2,2,0; intersection 2/8 and counts 2,3,2 / 2,1,1 / 1,1,0. Selecting Open Gate showed top related Mosaic Inlet score4 and exact cut/arc/grid/cool labels. Choosing Mosaic outside filter preserved 2/8 and correct archive link. Adding mono produced 0/8 and counts 0,0,1 / 0,0,0 / 1,1,0 with selected Mosaic retained; Undo restored 2/8 and retained selection; Reset restored 8/8 and Ember. Gallery Silent Orbit link opened selected Orbit with 8/8 and matching return anchor. Original home art rendered; observed desktop document did not exceed viewport.
- Repository main only, zero open PRs/issues; actual Malware, Dependabot, Code scanning and Secret scanning lists had zero open findings at inspection. This time-bounded review is not a guarantee of perfect security. No registry or separate distribution license asserted.
