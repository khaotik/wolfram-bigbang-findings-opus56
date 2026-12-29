# Hypergraph explorer

Every rule found by the searches: a picture of its evolution, and three charts.

A *universe* is a rule plus an initial condition. A *worldline* is one chain of valid events in it. Where several events are possible, the
PRNG of the simulator picks one, so its seed decides which worldline is followed. The pictures and the dimension chart show one worldline.

    ./launch-http-server.py [--bind=127.0.0.1] [--port=8080]

It needs only Python 3 and a browser, downloads nothing, and works from any folder. Click or tap the picture to choose another rule.

| Chart | Shows | One line is |
|---|---|---|
| dimension | How many vertices lie within `r` steps of a vertex, after 10,000, 30,000 and 90,000 events. With log scales, the slope is the local dimension | One starting vertex, up to 50 in one worldline |
| activity | How many places the rule can be applied to, during 10,000 events | One worldline: up to 32 of the universe in the picture, the others from universes with other initial conditions |
| activity dispersion | How fast the active vertices spread with radius, compared with all vertices | One worldline, up to 12, from several initial conditions |

- **Active vertices** in the third chart are those used by the next 1,000 events, after 10,000.
- **Dimension:** exact counts in the largest connected piece, until everything is reached. Radii are stored one by one up to 256, then
  about 1% apart. Lines flatten on the right because the hypergraph ends.
- **Local slope:** taken on the median of the shown lines, between radii about 15% below and above.
- **δ, the tree test:** take four vertices, add up the distances of the three ways to pair them, and halve the gap between the two
  largest sums. Shown is the mean over all sets of four from 24 random vertices within `r` of the starting vertex, then the median over the
  shown starting vertices. A tree gives 0, a hyperbolic sheet levels off, and a flat sheet or a solid grows in proportion to `r`. Being a
  mean, it barely notices rare large loops.
- **The numbers under the charts** summarise all measured worldlines of the rule, with several initial conditions and PRNG seeds.
