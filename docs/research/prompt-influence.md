# prompt-influence — the research view (mutable; decided findings leave through journal.md)

## the idea in one line

if every prompt shipped with a contribution map — which context parts moved the output, how much, why — steering stops being folklore (vibes, "put instructions at the end") and starts being measurement.

## the vocabulary, terms defined at first use

- **attribution** (input → output): per-token or per-part scores of how much each piece of the prompt moved the output. the map is *local* — valid for one prompt, one output; not a law of the model.
- **behavioral attribution**: attribution without weight access — closed API models. the instruments are all counterfactual: **leave-one-out** (drop a piece, diff the output), **swap** (replace one token/phrase, watch what flips), **position moves** (same content, new slot), **paraphrase** (meaning held, surface moved). what survives is causal; what survives everything is irrelevant.
- **salience methods** (gradient×input, attention maps, attention rollout): pretty, cheap — and **attention is not explanation** (Jain & Wallace, 2019): attention weights correlate weakly with what actually moved the output. treat any gradient/attention map as a hypothesis, never a verdict.
- **faithfulness vs plausibility**: an explanation can read perfectly and misreport causes — models don't always say what they think (Turpin et al., 2023). the only judge of faithfulness is behavior under intervention. this gap is measurable; collecting the measurement is the research.
- **mechanistic interpretability**: the deeper sibling program — inside the weights: circuits, induction heads, features via sparse autoencoders (Anthropic, "Towards Monosemanticity", 2023). needs weights; closed models bar the door. behavioral attribution is what we can do TODAY; mechanistic is the fork once a run happens on open-weights (ollama lane).
- **Shapley framing**: the principled template — the prompt is a cooperative game, each context part is a player, contribution = marginal value over all orderings. exact is exponential in parts; leave-one-out is its first-order neighbor (cheap, noisy, local). the honest frame for every number below.

## the classification verdict (what kind of research this is)

not mechanistic interpretability — that opens weights. this is **behavioral interpretability / input attribution** through black-box counterfactuals, with an applied twin: **prompt controllability** (using the measured map to place, cut, or duplicate context on purpose). position effects are the entry-level law here: lost-in-the-middle (Liu et al., 2023) — models underweight middle context — already implies "where you put it" is half the steering.

## why our notebook is the bench

grounded chat already renders numbered slots [1..4]. ablation fell out for free:

1. **slot leave-one-out**: regenerate with slot [n] missing; influence(n) = Δ(answer, citations). the demo lane makes runs deterministic — same chunks, same hash embeds, noise-free pairs.
2. **citation faithfulness**: the model self-reports [n]; LOO reports the causal [n]. do they agree? the mismatch rate IS the research number; a low mismatch rate is also a product feature (citations you can trust).
3. **position shuffle**: move a chunk's slot; does influence follow the content or the seat? lost-in-the-middle, measured on our own pipeline.
4. **self-knowledge probe**: ask the model to rank the slots it used; correlate with the LOO ranking. correlation high → the model knows its evidence; low → its self-report is theater (probing "does the model know what it used").

## constraints, stated

closed-model attribution = per-pair measurements and finite experiment budgets (each probe costs tokens); open the numbers as local truths, never global laws. all experiments run on the demo lane first (free, deterministic), only the final pass goes through a live key.

## next (needs a yes, one slice each)

- bench harness in src/core/ablate.ts: LOO over numbered slots, diff scoring
- experiment 1 on the seed notebook (deterministic, zero key)
