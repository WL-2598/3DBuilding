# Visual style guide · Winter Town

The town reads as one illustrated storybook winter at night. Every asset should
look like it belongs to the same book.

## Light

- Night exterior: deep blue sky (`#0b1730`), snow lit by a cool sky and warm
  windows.
- Interiors: warm amber practicals only. Wall lanterns, candles, firelight,
  string lights. No white studio key light in the final look.
- Fire and candles are the brightest objects in a room; nothing else clips to
  white.

## Palette

| Role | Colour | Notes |
| --- | --- | --- |
| snow | `#e5eff9` to `#dfe9f3` | never pure white |
| night sky | `#0b1730` / `#16304f` | |
| dark walnut timber | `#4d3220` base | half-timbering, beams, frames |
| honey oak | `#a9743a` – `#c99552` | table tops, boards, boards |
| limewash plaster | `#efe5d4` | gable infill, interior walls |
| fieldstone | `#8c857a` grey-warm | chimney, porch, plinth |
| teddy pink | `#f0a0b4` | one character, never used elsewhere |
| accent red | `#8f3029` / `#a8322c` | bows, gifts, stockings, berries |
| pine green | `#2e5741` | garlands, trees |
| brass | `#c79c5e` | hardware, bells, candlesticks |
| copper | `#b2683c` | kitchen pans |
| warm light | `#ffc061` / `#ffdca0` | emissive cards, never surfaces |

## Materials

- Tiling PBR first (ADR-004). A material may carry a normal map; tangents are
  left to the renderer.
- Roughness stays high on cloth, snow, plaster and raw timber; low only on
  glazing, brass and copper.
- Stone is warm grey, not white, and never near-black between stones.
- Glass is translucent amber inside, cold blue outside.

## Props and dressing

- Everything in a room must come from its reference image. Additions are
  recorded as `SUP-nn` in the envelope.
- The teddy is a character: cream muzzle, dark eyes, knitted scarf, mug in its
  paw. Do not duplicate it as generic decoration.
- Garlands, bows and stockings are Christmas dressing; keep them clustered on
  the mantel, the door and the big window rather than spread everywhere.

## Composition

- Ground floor reads from the front door looking north (I03's camera).
- The double-height bay at the front lets the loft rail and gable window be seen
  from inside; keep that volume open.

## Reference images

`e10/reference/E10_A1-approved-main-visual.png` (style),
`e10/reference/I03_粉色小熊壁炉客厅.webp` (Room 1) and
`e10/reference/I01_双层阁楼卧室剖面_粉色玩偶.webp` (Room 2 style/proportion
reference). They are documentation, not texture sources; Room 2's furniture
placement follows the user-confirmed loft brief rather than I01's lower-floor
bed placement.
