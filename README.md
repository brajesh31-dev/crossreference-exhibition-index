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

Serve site/ with static files and ES module MIME. Node24 npm test exhausts 512 tag subsets × two modes = 1024 settings, comparing an independent bitset oracle for exact filtered IDs and 9,216 contextual counts, plus independent pairwise shared-label matrix and stable order, normalization, copy and history. Actual V8 candidate model tests passed. The separate native browser fixture checks actual result IDs, all nine counts, draft and intersection/union, selected and related links/ranking, empty result, Undo/Reset, original art, responsive overflow and custom404 over four widths × two motion preferences. Hosted and direct live verification remains pending until observed.

No account, private collection, actual people, events, material claim, external runtime, audio, sale or transaction. No license, package or separate release granted.
