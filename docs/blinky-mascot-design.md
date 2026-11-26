# Blinky: the Wink bookworm mascot

This is the approved design. Nothing here is built yet. Every section was approved by the owner with an animated mockup on 2026-11-25.

## Rules that apply everywhere

- **Always the same body.** It has a head and exactly 4 segments behind it. It never gets longer or shorter, and never coils into a longer shape.
- **Never floats.** Blinky always rests on a surface or holds one. The surface can be the tab bar's top edge, a sheet's top edge, a card's top edge, a bar or line, or a book.
- **Fluid motion only.** Never toggle between two poses, and never hop. Movement uses the real inchworm gait (see below). Idle is a gentle body wave, not a bob.
- **Whole body visible**, unless Blinky is deliberately going behind something. Anything that goes behind an object goes behind that object's edge line.
- **Never covers important UI**, such as the timer, the level number or tab icons.
- **Signature move:** a slow wink. One eye closes over about 0.2s, holds about 0.25s, and opens over about 0.28s.
- Reduced motion and tap-to-skip behave as they do today: Blinky's moments are skipped or replaced with a fade.

## Look

| Part | Spec (head-local units, head center at 0,0) |
|---|---|
| Head | circle r 25, fill `#a9d29c` |
| Segments | r 15, 14, 12, 10 at (20,12), (37,15), (52,18), (65,21); fills alternate `#a9d29c` / `#8fbf86` (the first segment is `#a9d29c`) |
| Outline | `#1f1d24`, stroke 3 |
| Antennae | two curls from the top of the head, thick enough to read at small sizes (stroke about 4.5) |
| Glasses | no temples, floating; lenses r 10.5 at x ±13, filled body green, coral `#d9785f` rims (stroke 2), short straight bridge |
| Eyes | r 2.8 at x ±12 |
| Cheeks | pink `#f2a7a0` ovals |
| Mouth | small smile |
| Arms | tiny round nubs, r 4.5, never sticks |

When resting on a surface, the head center sits about 27 units above the surface, and each segment sits at its own radius above it.

### Inchworm gait

Each stride has two halves. In the first half, the head stays put while the tail scoots forward and the middle arches up. In the second half, the tail stays put while the head reaches forward and the arch flattens. Each segment's forward shift is weighted by how far it is along the body (0 at the head, 1 at the tail). The arch height is `sin(pi * t)` across the stride, with each segment lifted by `sin(pi * w)`. Each half is eased in and out. A stride is about 14px at phone scale and takes 0.28 to 0.4s.

**Turning around:** the body curls through itself. The tail swings under and behind the head and out the other side, pivoting on the body's center, over about 0.5s.

## Home

- **Idle:** a gentle body wave.
- **Dozing:** if you're idle, Blinky dozes off with floating z's. Tapping it wakes it with a big wink.
- **Tapped spine:** Blinky crawls along the spine strip to it using the inchworm gait.
- **Opening a book:** Blinky pops out from inside. The cover cracks open, Blinky peeks out and pushes it, and the existing `BookOpening` hinge swing takes over. Blinky sits on the title page while the leaves flip, then rides the page as it grows into the session screen. This adds under 1 second.
- **Extras:** it carries a newly added book to the shelf. When tapped, it does a random trick (wave, spin or dance). Sometimes it pulls a spine out and pretends to read it.

## Timer (`src/screens/Session.tsx`)

- Blinky sits in the bottom-right corner on top of the Stop bar, never on the timer.
- It reads its own tiny book, a mini Wink paperback. The book has blue `#8fc2e3` stripes at the top and bottom and a white middle. The sun-and-hills picture (sun `#f7e4a4`, hills `#bfe0cb`) is only on the left inside page. The closed cover is plain stripes with a small title line. The book must look the same open and closed.
- Every few minutes Blinky gives a slow wink. On long reads it yawns and stretches.
- **On Stop:** Blinky slides a coral bookmark card (V-notched end, pink tassel) down into the closed book with the tassel sticking out, then inchworms off to the Save sheet.

## Save session sheet (`src/components/PageEntry.tsx`)

1. Blinky hugs the Save button's top-right corner and nods each time the page number changes.
2. When you tap Save session, Blinky's squeeze is the press, with sparks.
3. When it says Saved, a fluid happy ripple runs through the body, Blinky winks, and the saved page count counts up on the button.

## Page transitions (tab bar and sheets)

Each tab switch picks **one of two styles at random**:

- **Inchworm walk:** the page changes immediately and Blinky crawls along the top of the tab bar to the new tab. When a sheet slides up, its top edge scoops Blinky up and carries it. When the sheet closes, Blinky rides back down onto the tab bar.
- **Tab-line ride:** Blinky stands on the active-tab underline and rides it as it glides to the new tab (about 0.55 to 0.85s, eased in and out). Each segment follows on a soft spring, so the body lags at the start and settles at the stop. When a sheet slides up, the underline lifts with Blinky on it and becomes the sheet's grab handle (width 40 shrinking to 28). It goes back down when the sheet closes.

If you tap a new tab while Blinky is still crawling, it switches to the line ride to catch up.

Blinky rests on the tab bar's top edge above the active tab and never covers a tab icon. On the rightmost tab, it is inset so its whole body stays on screen.

Rejected: peek-a-boo (ducking behind the tab bar).

## Finishing a book (`src/screens/Finish.tsx`): stamp it

1. As the white title card slides up (0.55s delay, 0.7s), Blinky rides in on its top edge, fading in with it.
2. Blinky rears up: the head lifts and pulls back toward the tail, and the first segments follow.
3. Blinky presses down. The head squashes about 14% from its bottom, and the card dips 2px.
4. The FINISHED stamp thunks into place (scale 1.5 to 1 over 0.2s) with gold sparks (`#e9b44c`). In this design the stamp appears only when Blinky presses.
5. Blinky winks.

**Rating:** Blinky gives a small nod on each star tap. On Save rating, a happy ripple runs from head to tail and Blinky winks.

Rejected: closing a tiny book, and a victory lap.

## Reading level-up (`src/components/ReaderNumber.tsx`): boop the number

Wink has no badges. Level-ups are the earned moment. If badges are added later, they reuse this celebration.

1. Blinky stands on the level bar (the 4px rule), right under the level number, clear of "How it works".
2. The banner wipes in.
3. Blinky rears up and boops the number with its head. The boop is what makes the number roll up (a 3px bump, then the 0.3s roll), with gold sparks.
4. Blinky settles and winks. The banner recedes as it does today.

**Required change:** the level-up banner must stop just above the rule (today it covers the whole block), so Blinky still has a surface to stand on.

Rejected: pushing the bar full.

## Random surprises

All four are approved. They are rare (about one surprise a day at most), happen only while Blinky is idle, and never happen during the timer.

- **Ladybug visitor:** a tiny ladybug flutters in and lands on an antenna curl. The antenna bobs, and Blinky looks up at it, a bit cross-eyed. The ladybug flies off and Blinky winks.
- **Glasses polish:** Blinky huffs (the head swells about 5%) and one lens fogs white. A nub rises and circles the lens until it clears, a gleam sweeps across, and Blinky winks.
- **Dusty sneeze:** a puff of book dust drifts over. Blinky rears back slowly with its eyes squeezing ("ah... ah..."), snaps forward on the sneeze as the dust bursts away, and a ripple runs down its body. Then it gives a sheepish wink.
- **Rare golden glint:** a warm gleam sweeps across the glasses with a small rotating sparkle, then a wink.

## Outfits

Approved by the owner with animated mockups on 2026-11-25 and 2026-11-26. Outfits are small add-ons (hat, scarf, prop). The body never changes, the antennae always stay visible (a hat has holes they poke through), props rest on the surface or sit in a nub, and nothing covers important UI. Background effects (snow, leaves, confetti, sparkles) fall or twinkle behind Blinky and fade at the shelf. All outfits are original designs.

### Calendar

- **Seasons** are always on and change on the 1st: winter Dec 1, spring Mar 1, summer Jun 1, fall Sep 1. Southern hemisphere readers get them flipped, based on location.
- **Holidays** replace the season outfit for a few days, then Blinky goes back to the season outfit:

| Holiday | Dates |
|---|---|
| New Year | Dec 31 to Jan 2 |
| Valentine's | Feb 12 to 14 |
| St. Patrick's | Mar 15 to 17 |
| World Book Day | Apr 23 |
| Halloween | Oct 24 to 31 |
| Thanksgiving | Mon to Sun of Thanksgiving week |
| Winter holidays | Dec 18 to 26 (cozy, not tied to one religion) |
| Wink anniversary | the day the reader joined |
| Birthday | the reader's birthday (the app needs to ask for it) |
| Back to school | start date based on the reader's location |

### Seasons

- **Winter: scarf and cocoa.** A blue `#8fc2e3` scarf with cream `#f4ead8` stripes wraps the neck between the head and first segment; its short tail sways. Both nubs hug a tiny cream mug of cocoa with a coral heart in front of the chin, resting on the surface. Steam curls up and drifts left.
- **Spring: daisy and watering can.** A white daisy with a yellow center is tucked at the base of the right antenna and sways. A small blue watering can rests on the surface: one nub grips the handle, the other steadies its side. Drops fall from the spout onto a tiny sprout on the shelf, which slowly grows.
- **Summer: ice cream and sun.** A pink scoop on a waffle cone is held up in the left nub and tilts a little. A drip slides down the cone and falls to the shelf every few seconds. A small yellow `#f7e4a4` sun turns slowly in the upper right, behind everything.
- **Fall: leaf on the head.** One big orange `#e0894a` leaf with veins rests on top of the head between the antennae and rocks gently. A few leaves (orange, coral, gold, rust) tumble down behind Blinky.

### Holidays

- **New Year:** a slim coral party hat with yellow dots and a pom-pom between the antennae, falling confetti, and a sparkler in the left nub with crackling gold sparks.
- **Valentine's:** a white envelope with a coral heart seal held in both nubs with small hearts floating up, and a pink bow tied on the right antenna that moves with it.
- **St. Patrick's:** a dark green `#3f6b45` bowler hat with a yellow band and a tiny clover (antennae poke out the top), and a four-leaf clover held up in the left nub with a gold glint.
- **World Book Day:** the left nub leans on a stack of three tiny books on the shelf (coral, darker green, and a Wink paperback on top, white with blue stripes), with a gold twinkle now and then.
- **Halloween:** a purple `#6a4c93` pointed hat with an orange band and a floppy, bendy tip (antennae poke through), a carved pumpkin on the shelf under one nub with a flickering yellow glow (cute, not scary), and a small purple bat flitting across the top of the screen.
- **Thanksgiving:** a white napkin bib with a coral pattern tucked at the neck, a fork held upright in the left nub tilting toward the pie, and a steaming lattice-top pie in a tin on the shelf.
- **Winter holidays:** a string of twinkling colored lights (coral, yellow, blue, mint, pink) draped along the back segments, a coral gift with a cream ribbon and wiggling bow held between both nubs, and soft blue snow falling behind.
- **Wink anniversary:** a little gold `#e8b04a` trophy cup on the shelf with the left nub resting on its side and a white glint flashing on the rim, plus gold sparkles twinkling around the screen.
- **Birthday:** a cupcake (blue liner, pink frosting, sprinkles) on the shelf under the left nub, with one striped candle. The flame flickers and bends away every few seconds, as if Blinky is blowing on it.
- **Back to school:** a small coral backpack with a flap and pocket rides on the first segments and bobs with the body wave (strap in front), and the left nub holds up a yellow pencil that tilts and sways a little.

### Changing outfits: shimmy swap

1. A happy wiggle: the head shimmies side to side while a stronger ripple runs through the body and the antennae wiggle (about 1.4s).
2. The wiggle shakes the old items loose. They tumble off, spinning, and fade.
3. The new neck or head item wraps or settles on from one side (about 0.9s).
4. If the outfit has a held item, the nubs reach up and it drops softly into them with a tiny settle (about 0.7s).
5. Blinky winks, and three small gold sparkles pop around the head.

It plays once, on the first app open on or after a change date, including when a holiday ends and Blinky goes back to the season outfit. With reduced motion, the outfit simply swaps.
