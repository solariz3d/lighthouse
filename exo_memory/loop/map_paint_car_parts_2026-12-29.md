# Paint: a car's parts that make sense (librarian, L, 2026-12-29 02:1x)
**HIS, 02:05:** "THE steering wheel, and the wheels are the same part on the demo chasis, whyyyy, the paint is so close to being amazing, but we need to do a pass on the cars and all of their parts to make sure they make sense, it is so close to being perfect"
**What he will see:** he points at the steering wheel and only the steering wheel lights up, is named so, and takes a colour; the same on every car. No order before his GO.

## Checked
- **Why:** Paint makes a part of a PICTURE and everything that wears it (T-180 `app/home/paint/job.js`, `partsOf`). The demo chassis' maker put one dark grey on the steering wheel's grip and the tyres, and one other grey on the steering wheel, the wheels, the struts, the turbine and the windshield's pillars.
- **Not that car alone:** bench `world/car-parts` over his 19 cars and protos: every one has parts that hold several things, 117 in all. On 17 the steering wheel shares a part, on 14 with the road wheels. The kinds "steering wheel", "wheels" and "suspension" come from the car's own tree; the others go by the maker's names, so 117 is a rough count.
- **Names:** the first word that fits the material wins (`app/home/paint/mode.js`:26), so a car has up to five parts called "Metal", red seats are "Lamps", and what fits nothing shows its maker's word ("Gris", "Boton", "Placeholder BodyPaint3").
- **The game can tell some apart:** the patch's own car settings choose by `insideWheel`, `insideSteeringWheel`, `insideInterior` (`extension/config/cars/generic/generic.ini`:11, :64). Its makers' page gives a flat colour or a file for the chosen pieces (`RESOURCE_COLOR_`, `RESOURCE_FILE_`: wiki "General - Shader replacements", read by a helper).

## Not known
- Whether a skin's own `ext_config.ini` may do this to single pieces: the makers' pages do not say. One car, one skin, one look in the game settles it, and comes FIRST: without it a split shows in the hub and not in the game.
- Two pieces of one name in different places (a "Cilindro" in the steering wheel and one in the body): by name alone both would change.
- No painted skin of ours has been looked at in the game yet (`handback/p-d985-paint-O_2026-12-27.md`, point 5).

## Mine, for him to judge
Parts by what they are, in one order on every car: Body (and its second colour) · Wheels · Tyres · Brakes · Suspension · Steering wheel · Seat and cockpit · Glass · Lamps · Engine · Trim. A part with several looks opens into them. Skins he has saved keep opening as they are.
**Wrong if** on any of his cars a click on one thing colours another, or the game shows it otherwise than the hub.
