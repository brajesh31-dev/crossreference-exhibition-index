# Exact label index

## Domain

Eight fixed invented specimens, each assigned one or more exact labels within three disjoint facets. Medium: ink, cut, pencil. Form: arc, grid, stripe. Tone: warm, cool, mono. Labels are arbitrary editorial descriptions of original digital vectors; they are not claims about actual material or manufacturing. Catalogue order is fixed.

## Query and contextual counts

Normalize tags to recognized label keys in canonical facet order, deduplicating. Mode defaults to union. Within each facet with active selected labels, union requires the specimen contain any selected label; intersection requires every selected label. Empty facet imposes no constraint. AND the three facet predicates. Result list follows catalogue order.

For each facet F and each label t∈F, remove all selected labels in F from the query, leave other facets unchanged, then count specimens satisfying those other-facet constraints and containing t. This is an independent single-label count, not a projected count for whichever operation might follow a click. The published counts use applied—not draft—filters. Zero counts remain available so a user can intentionally compose an empty query or change other facets.

## Related specimen ranking

Given a selected known specimen, collect its exact labels in canonical order (all facets). For each of the other seven entries, intersect exact label sets. Score=intersection cardinality. Exclude zero score and self. Sort by score descending and preserve the original catalogue order on ties (stable array sort). Related entries remain available independent of the current filtered list; selecting one changes only inspection state and updates its gallery link.

## Independent oracle

Construct per-label bit masks from immutable tags, one bit per specimen. For each selected subset and mode, independently OR or AND label masks per active facet, AND the facet masks, then decode actual IDs. For a candidate count, omit its facet and bitwise intersect the single-label mask. All 512 subsets including empty × both modes are exhaustive; compare each exact ordered result and all nine contextual counts (9,216 values). For related ranking, use the per-label masks to check whether each pair of specimens has any shared bit label, then sort by score and explicit catalogue index as independent tie breaker. Compare every result ID, shared label ordering and score.

## State

Draft native checkboxes and mode do not alter applied query until Apply. Changed state saved in capped32 history, no-op omitted. State getter copies tag array. Undo restores complete applied filter state; selected specimen stays independent. Reset clears filters/history and returns selection to Ember. Gallery hash may select a known initial specimen with all filters empty. No persistence or data upload.
