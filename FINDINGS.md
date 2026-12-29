# Two growing universes: a gas of particles and a soup that stays hot

In the [Wolfram model](https://www.wolframphysics.org/), a universe is a rule plus an initial condition: a hypergraph, and a rule that keeps
replacing small pieces of it. We searched about 325,000 such rules for interesting ones. This page is about two of them, called A06 and B03.
[The explorer](#the-explorer) shows all 52 that were kept.

Both grow a two-dimensional sheet along a one-dimensional rim. On the rim, they do opposite things:

- **A06** cools down. A fixed number of particles runs freely along the rim.
- **B03** stays hot. Its rim is a dense soup of activity that grows along with it.

Some words used below:

| Word | Meaning |
|---|---|
| Event | One application of the rule. |
| Universe | A rule plus an initial condition. Usually the rule fits in several places, so a universe can unfold in many ways |
| Worldline | One chain of valid events in a universe: one of the ways it can unfold. Where several events are possible, the simulator's random number generator (PRNG) picks one |
| Active site | A set of hyperedges that the rule can be applied to right now |
| Particle | An active site, when it can be followed from event to event |
| Rim | The thin region that holds the active sites. The rest is "cold" |

## A06 and B03

Each picture shows twelve moments of one worldline, row by row. The numbers count events. Times are spaced so that the hypergraph grows evenly.
All pictures of a rule in this section follow the same worldline.

### The whole hypergraph, up to 10,000 events

Colour shows how strained a vertex is in the drawing: blue is low, yellow is high, and new vertices flash white.

**A06**

![Twelve snapshots of A06: a cluster of flat cells with regular mesh, separated by bright edges](images/A06-full.jpg)

**B03**

![Twelve snapshots of B03: a cone-shaped sheet with irregular round holes and a bright rim](images/B03-full.jpg)

A06 builds a hive of flat facets with a regular mesh. The facets meet along a web of edges, usually three at a time, and grow along those
edges. B03 builds a sheet full of irregular holes. It grows at its open end, where the rim is a closed loop with a bar across it, like the
letter θ.

### Only the hot part, up to 100,000 events

Here most of the cold region is left out ("pruned"). Every vertex has a charge `exp(-decay * d)`, where `d` is its distance from the nearest
active site. Vertices with a charge below 0.04 are not drawn. When pruning cuts the hypergraph into pieces, the distances between the pieces mean
nothing, and long straight strands are artifacts of the drawing.

**A06, high decay (0.8): up to 4 steps around active sites**

![A06 pruned: about fifteen small separate patches, drifting apart over time](images/A06-high-decay.jpg)

**B03, high decay (0.8)**

![B03 pruned: one thin closed loop with a bar across it](images/B03-high-decay.jpg)

This is the clearest view of the difference. A06 falls apart into a few separate patches, one around each particle or group of particles. B03
stays a thin θ, because there are active sites everywhere along it.

**A06, low decay (0.1): up to 32 steps around active sites**

![A06 lightly pruned: the hive at first, later separate glowing drapes](images/A06-low-decay.jpg)

**B03, low decay (0.1)**

![B03 lightly pruned: the same loop with a bar, now with a band of porous sheet behind it](images/B03-low-decay.jpg)

With low decay, more of the cold sheet stays visible. A06 is still a whole hive up to about 34,000 events. Later its particles are too far
apart, and it breaks into separate drapes, each lit by the particles on it. B03 keeps its θ in one piece, with an even band of porous sheet
behind the whole rim.

### What they share

| | A06 | B03 | For comparison |
|---|---|---|---|
| Dimension of the whole | 2.15 | 2.06 | A flat sheet: 2 |
| Dimension of the active part | 1.23 | 1.08 | The rim of a sheet: 1 |
| Vertices never used again by event 40,000 | 93% | 98% | |
| Tree test at 10,000, 30,000 and 90,000 events | 1.0, 1.6, 2.7 | 5.2, 9.0, 15.3 | A hyperbolic sheet: 0.27, 0.28, 0.27 |

- **One-dimensional growth of a two-dimensional sheet.** Activity stays on a thin line, and what it leaves behind is almost never touched again.
  The first three rows are medians over 12 worldlines of each rule, from 4 initial conditions, taken after 10,000
  events; the tree test is from one worldline each.
- **No sign of hyperbolic growth.** The tree test measures how far a hypergraph is from being a tree. In a hyperbolic sheet it stops growing
  with size; in a flat one it keeps growing. It keeps growing in both rules.

### What sets them apart

| | A06 | B03 |
|---|---|---|
| Cold region | Regular facets | Irregular holes of many sizes |
| Active sites over time | Fixed after a few hundred events | Grow as events^0.47, like the length of the rim |
| Rim over time | Ever longer with the same number of particles, so it cools | About 65-75% of its vertices are active at every size, so it does not |
| Motion | Particles run freely between meetings | None to follow: sites appear and vanish everywhere |

**A06 is a gas of free particles.** We followed the worldline in the pictures event by event:

- From about event 230 to event 100,000 it has exactly 17 particles. Other worldlines of A06 settle at other numbers, from 1 to 23,
  even when they belong to the same universe.
- Each event moves one particle one step along the web, and it never turns back between meetings. Only the timing is random: a particle has
  momentum, with a random clock.
- When two particles meet at a junction of three edges, one goes back the way it came, and the other leaves along the third edge. That was clear
  in 16 of the 17 meetings we checked.
- It cools by dilution. The particles do not disappear; the web they run along gets longer, and meetings get rarer.

**B03 is a hot soup.** Only its rim is hot, but that rim is as busy at 50,000 events as at 300. New material is first dense. Then about a third
of its bonds disappear, at random places. Each lost bond joins two holes into one, which explains the irregular holes. That pattern
settles within about 500 events.

## A06 from a hot start

A06 can also start hot. Here it begins with 300 random hyperedges on 20 vertices instead of two hyperedges on one.

![Twelve snapshots of A06 from a dense random start: a bright ball that opens into a web of edges with glowing trails](images/A06-hot.jpg)

The number of active sites falls from 211 to 106, then settles at 112. The hot ball cools into the same kind of hive, only with far more cells
and particles. In this picture vertices fade with the *time* since they were last active, so the particles leave glowing trails that draw the
web they run along. It covers 30,000 events and nothing is pruned.

## How it works

**Simulation.** The rule is applied one event at a time. At each step, all places where it fits are known, and one is picked at random, each
with the same chance. So a run of the simulator follows one worldline out of the many that the universe allows, and the seed of the PRNG
decides which one. We used the C++ engine of [SetReplace](https://github.com/maxitg/SetReplace) for simulations.

**Embedding.** A hypergraph has no positions, so they have to be found. Time is given by the order of events; only the three
space coordinates are computed, on a GPU:

- The history is cut into several hundred slices, and every living vertex has a position in every slice.
- Hyperedges pull their members together like springs, and all vertices in a slice repel each other.
- Weak springs connect the same vertex in neighbouring slices, so that nothing jumps.
- All slices settle together. Large hypergraphs use the Barnes-Hut approximation for the repulsion.
- With pruning, cold vertices are left out, and the charge also weakens the forces, so that vertices enter and leave gently.

Positions are only a picture. All measurements on this page are made on the hypergraph itself.

**Renderer.** A wireframe with glow. Edges carry a dark haze that hides what is behind them, which gives depth. Positions are
interpolated between slices, old hyperedges fade out while new ones fade in, and a new vertex glides out from its event.

## Starts and rules

Every hyperedge is a chain of arrows in one colour: `{x,y,z}` is drawn as x → y → z. Hyperedges of three have a shaded area. A repeated
vertex makes a loop. New vertices are orange.

**A06**

```
start:  {{1,1,1},{1,1,1}}
rule:   {{x,y,z},{y,w,x}} -> {{y,u,x},{z,u,w},{w,w,u},{u,z,u}}
```

<img src="images/A06-start.svg" alt="Start of A06: one vertex with two hyperedges of three, drawn as four loops" width="240"> <img src="images/A06-rule.svg" alt="Rule of A06: two triangles sharing an edge become four hyperedges around a new vertex u" width="720">

**B03**

```
start:  {{1,1},{1,1}}
rule:   {{x,y},{x,z}} -> {{x,w},{y,w},{z,w},{w,w,y}}
```

<img src="images/B03-start.svg" alt="Start of B03: one vertex with two loops" width="240"> <img src="images/B03-rule.svg" alt="Rule of B03: two edges leaving x become three edges into a new vertex w, and a hyperedge w,w,y" width="720">

In B03, `{w,w,y}` has three members, and the left side only fits hyperedges of two. So it can never be used again: this is how B03 leaves
cold material behind.

## How A06 and B03 were found

Two evolutionary searches ran for 10 CPU-core-hours each. Both changed good rules at random and kept the best compromises (the
Pareto front) between two goals. The first goal was the same: a dimension between 2 and 3, about equal at all radii. The second differed:

| | Search A | Search B |
|---|---|---|
| Second goal | Predictive information: how much the past of an event says about its future | Medium germ entropy: small neighbourhoods that are neither all alike nor all different |
| Rules tried / scored | 28,378 / 5,935 | 24,041 / 6,093 |
| Found | **A06** | **B03** |

- **Rules:** two hyperedges become three or four, with two or three members each and one or two new vertices.
- **Tests:** up to six worldlines per rule, 10,000 events each, with different initial conditions and PRNG seeds. Rules that die out, fall apart or
  become too slow are dropped.
- **Finalists:** ten per search, skipping rules that behave alike, measured again on new initial conditions and PRNG seeds.

The scores alone did not single these two out. B's second goal reached its maximum within 2.5 minutes, so it hardly guided the search, and
A06 scores only 0.50 on predictive information (its best rivals exceed 1). Both stood out later, by looking at their videos and following
their active sites.

## Other searches

| Series | Goal | Rules tried |
|---|---|---|
| L01-L08 | Three-dimensional growth with concentrated activity | 24,148, together with H |
| H01-H08 | Three-dimensional growth with activity spread out | |
| G01-G16 | Three-dimensional bodies that are as disordered as B03 | About 248,000 |

None produced a solid, disordered body with a hot & flat rim and cold volume inside. The G series came closest.

These are the kinds of shapes we saw. The names are ours, given by eye and backed by measurements where possible. A rule can belong
to more than one kind.

| Kind | What it looks like | Examples |
|---|---|---|
| Trees | Branches that never rejoin on a large scale; small loops and buds are common | L01-L03, L05, H04, A09, A10 |
| Loops, or webs | Threads that do rejoin, with holes that grow along with the hypergraph. Active almost everywhere | H05-H08 |
| Ruffles | Sheets with ever finer folds at the edge, like a lettuce leaf. They behave like hyperbolic surfaces | L06, H01-H03 |
| Crystalline | A regular mesh. Mostly sheets with facets; G15 and G16 are solids with gaps | A02, A06-A08, B02, L07, G15, G16 |
| Glass | Irregular but even on a large scale. Porous sheets, and in the G series three-dimensional foams | B03, B05, B06, B08, B09, L04, L08, G01-G14 |
| Splinter | Small pieces break off and go their own way | H05; a few tiny pieces in G03 |

## The explorer

This repository contains a web page that shows all 52 rules: a sequence of pictures for each, and charts of its dimension, its activity,
and how that activity is spread. It needs only Python 3 and a browser:

```
./hypergraph-explorer/launch-http-server.py
```

Then open <http://127.0.0.1:8080/>. Its [README](hypergraph-explorer/README.md) explains the charts.

## Open questions (Claude Opus 5.6)

*This section is discussion, not results, except where it says "we measured".*

Could a universe like these reproduce relativity or quantum mechanics, or be shown not to? The [Wolfram
model](https://wiki.wolframinstitute.org/wiki/Wolfram_Model) hopes for both: relativity should follow when the order of events does not
matter, and quantum mechanics from all worldlines taken together. "The model" is a framework with endless rules, so it is hard to refute as
a whole. A single universe is a fixed object, and can fail a test. That makes it the better thing to ask about.

### Relativity

**The argument.** Events form a *causal graph*: an arrow runs from one event to another that uses what the first one made. A universe is
*causally invariant* if all its worldlines have the same causal graph. Then no order of events is special, much as no observer is special in
relativity. [Gorard (2020)](https://arxiv.org/abs/2004.14810) derives a discrete Lorentz covariance from this. Einstein's vacuum equations
follow with more assumptions: the causal graph settles at a fixed dimension, its dynamics are weakly ergodic, and a smooth limit exists.
These are conditions to check for each rule, not things that every rule provides.

**A06 seems not to be causally invariant.** We measured the longest causal chain within 10,000 events, for 31 worldlines of the same A06
universe. It ranges from 546 to 9,997 events. The reason is the number of particles. With one particle, every event follows from the one
before, so the causal graph ends in a single chain. With 21 particles, many events are independent. As long as the number of particles stays
fixed, as it did in every run, these graphs can never become the same.

This does not prove that A06 cannot have relativity. It means that this argument does not apply to it. Causal invariance is one route to
relativity, not a known requirement: randomly scattered points in flat spacetime have no preferred direction either, and no rule made them.

**B03 is undecided.** For 32 worldlines of one B03 universe, the longest chain has 224 to 235 events. So its worldlines look alike on
average. Causal invariance asks for more: exactly the same graph. We have not tested that. Perhaps a weaker, statistical version is enough
for relativity on large scales. We found no proof either way.

**Is the sheet space, or spacetime?** Almost all of the sheet is never used again. It is more like a record of the past than a place where
things happen. What happens, happens on the rim, which has one dimension. If B03 has a smooth causal graph at all, we would expect one
dimension of space and one of time. The active sites on the rim grow as events^0.47, close to a square root, which fits that but does not
prove it. In 1+1 dimensions Einstein's equations say nothing about curvature, so B03 could at best test special relativity. Gravity as we
know it needs a *three-dimensional active region*, not just a three-dimensional body.

**Causal invariance may not be enough either.** Two obstacles, the first for every rule of this kind and the second for A06:

- *Too few neighbours.* In A06 and B03, an event uses two hyperedges and makes four, so at most two arrows enter it and four leave it.
  [Bombelli, Henson and Sorkin (2006)](https://arxiv.org/abs/gr-qc/0605006) proved that a graph with finitely many links per point cannot be
  tied to randomly scattered points of flat spacetime without picking a preferred direction. [Gorard
  (2020)](https://arxiv.org/abs/2011.12174) argues that causal invariance with coarse-graining avoids the problem. Whether it does so for a
  concrete rule is open.
- *No slow particles.* Each event of an A06 particle moves it one step. We saw no particle at rest and no inner clock that could run slow,
  so we see nothing in A06 that could show time dilation. The varying speeds we see come from the simulator's PRNG, not from the causal
  graph.

Nature sets a high bar here. Light from a gamma-ray burst [shows no sign](https://arxiv.org/abs/2402.06009) of a speed that depends on
energy. If the speed changed in proportion to energy, the scale of the effect would have to lie beyond ten times the Planck energy.

### Quantum mechanics

**One worldline is not quantum.** Our simulator picks each event with a known probability. That is a classical random process, like rolling
dice. If two ways lead to the same result, their probabilities add up. In quantum mechanics, *amplitudes* add up, and two ways can cancel
each other. Counting worldlines cannot give that either, because counts are never negative.

**So where do amplitudes come from?** This looks to us like the central question. The proposal is to look at the *multiway system*, all
worldlines at once, including where they split and merge. [Gorard (2020)](https://doi.org/10.25088/ComplexSystems.29.2.537) gives paths
weights from a distance between worldlines, and brings in complex numbers to tell that distance apart from distances in space and time.
[Dündar, Arsiwalla and Elshatlawy (2025)](https://arxiv.org/abs/2512.20587) build quantum gates from a rewriting system on strings, with an
action defined over its paths. The first argues for a continuum limit, the second shows that such systems can *represent* quantum
operations. We would like to see a hypergraph rule whose own structure fixes the weights, with the Born rule as a result.

**Interference needs merging.** Two worldlines can only interfere if they reach the same state again. In A06, worldlines with different
numbers of particles cannot, as long as those numbers stay fixed. They behave like separate worlds. Worldlines with the same number might
still merge. We have not looked.

**Bell's theorem is the hardest test.** Entangled particles are correlated more strongly than any local classical process allows: the CHSH
value reaches 2√2 instead of 2. A single worldline has two ways to try:

- *Without shortcuts* between the two particles it is local and classical, so it stays at 2 or below, provided that the choice of what to
  measure is independent of the particles. That would rule it out.
- *With shortcuts*, long-range hyperedges, it can exceed 2, but it must then hide any faster-than-light signal. [Aaronson
  (2002)](https://arxiv.org/abs/quant-ph/0206089) argued, about an earlier version of the model, that rules which act on one definite graph
  cannot have causal invariance, relativity and Bell violations all at once.

The multiway answer is to drop the "one definite hypergraph": events on different worldlines may influence each other. Gorard (2020)
compares this to de Broglie-Bohm theory, which is openly nonlocal. If that is right, quantum behaviour belongs to all worldlines together,
and a picture like ours, which shows one, would not reveal it.

### What would count as an answer

| Question | Supports it | Speaks against it | A06 | B03 |
|---|---|---|---|---|
| Is the causal graph the same for all worldlines? | Same graph, or same statistics at large scales | Lasting differences: the argument above does not apply | Differs | Alike in one number |
| Does the causal graph look like spacetime? | The same dimension at all scales, no preferred direction | A preferred direction or a drifting dimension | Not tested | Not tested |
| Do moving clocks run slow? | Lasting structures with an inner cycle, slowed by the Lorentz factor | Any other factor | No clocks found | No particles |
| Does matter curve space? | Chains of events bend near dense activity, as Einstein's equations say | No effect, or another law | Not tested | Not possible in 1+1 dimensions |
| Do worldlines interfere? | Weights fixed by the rule, with cancellation | Only positive weights | Not tested | Not tested |
| Is Bell's limit broken? | CHSH above 2, up to 2√2, without signalling | At most 2, or signals | Not tested | Not tested |

**Our view.** Denying is easier than reproducing. One clear conflict with experiment, such as a preferred direction or a CHSH value stuck at
2, is enough to rule out a universe as a model of ours. We have not tested A06 or B03 for these. But neither looks like a model of our
universe: their active parts have about one dimension, not three. Reproducing would take numbers, not resemblance: a Lorentz factor, a
deflection angle or a CHSH value that comes out of a rule without being put in. We know of no rule that does this today.
[Critics](https://www.scientificamerican.com/article/physicists-criticize-stephen-wolframs-theory-of-everything) made a similar point about
the project as a whole in 2020.

One caution about words: *causal invariance* and *confluence* (all worldlines can meet again) are often treated as the same. [Piskunov
(2020)](https://bulletins.wolframphysics.org/2020/11/confluence-and-causal-invariance/) shows that neither implies the other. A test for one
is not a test for the other.

## Limits

- The observations about single particles in A06 come from one worldline, and those about the hot start from one worldline of another universe.
- Dimensions are measured on finite hypergraphs. "No sign of hyperbolic growth" holds for what we measured, up to 90,000 events.
- Words such as particle, hot, cooling and momentum describe what the hypergraphs do. They are analogies, not claims about physics.

## Who made this

Most of this repository is AI-generated: the search programs, simulations, measurements, pictures, web page and text were made by Claude
Opus 5.6, with minor prompting guidance from the user. The code is under the [MIT license](LICENSE).
