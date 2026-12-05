# 3D-rendered-to-2D sprites and hand-drawn frame-by-frame animation in roguelikes / roguelites

> METHOD NOTE (read first). In this session page fetching was blocked for almost every site (gamedeveloper.com, 80.lv, steamcommunity.com, unity.com, mcvuk.com, gameinformer.com, wikipedia.org, habr.com, web.archive.org). Everything below therefore comes from **web-search result excerpts** of those pages, not from reading the full articles. Quotes are as returned by the search tool and should be re-checked against the linked page before being printed as verbatim quotations. Where a number or detail could not be found, it is listed under "Gaps" rather than filled in from memory.

## Dead Cells (Motion Twin): the 3D-to-pixel-art pipeline by Thomas Vasseur

### Takeaway
Dead Cells' characters are 3D models with a skeleton, animated in 3ds Max, exported as FBX and rendered by a small in-house tool at very low resolution with no antialiasing, plus a normal map per frame so a simple toon shader can light them; the reason was production: one artist, a deadline, and the need to change animations without redrawing every frame. Exact frame counts and time-per-animation figures could not be retrieved in this session.

### Cited Findings
- Thomas Vasseur was the only artist on Dead Cells for the first year, had little pixel-art experience, and chose 3D to meet the deadline — [search excerpt of the Game Developer deep dive / mirror](https://www.jikguard.com/news/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-dead-cells); summary also at [Game Anim, 31 Jan 2018](https://www.gameanim.com/2018/01/31/dead-cells-3d-pipeline-2d-animation/)
- Stated goal (Vasseur): the team needed a pipeline that could produce good pixel art "without having to hand draw each and every retake" — [mirror of the deep dive](https://www.jikguard.com/news/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-dead-cells)
- Step 1: a basic character model and its skeleton are made in 3DS Max and exported to FBX — [app2top summary](https://app2top.com/game_development/the-authors-of-pixel-dead-cells-used-3d-pipeline-to-create-2d-animation-114223.html); [80.lv case study](https://80.lv/articles/case-study-dead-cells-character-art-pipeline)
- Step 2: "A little homebrew program, developed for this very specific task, will then render the mesh in a very small size and without antialiasing, giving us that pixelated look" — quoted from Vasseur in the developers' [Steam forum thread "Pixel integrity?"](https://steamcommunity.com/app/588650/discussions/0/1291817208492158139/)
- Step 3: "Each frame is also exported along with its normal map, allowing us to render the volume using a basic toon shader" — same [Steam thread](https://steamcommunity.com/app/588650/discussions/0/1291817208492158139/)
- Reuse: "the animation I do for a character can be reused for another one" (Vasseur) — [Steam thread](https://steamcommunity.com/app/588650/discussions/0/1291817208492158139/)
- Fast iteration: timing of e.g. a hammer attack is changed by moving keyframes, and adding armour to a model is easy — Chinese translation of the article, [hxsd.com](https://www.hxsd.com/information/13552/)
- Not everything is 3D: a developer reply on Steam says most animations are 3D prerendered with a pixel-art shader, but some simpler ones are hand made — [Steam discussion](https://steamcommunity.com/app/588650/discussions/0/2741975115060630076)
- Known drawback admitted by Vasseur: pixels "flicker" between frames and the team did not find a fix — reported by [cursogame.dev (Portuguese write-up)](https://cursogame.dev/blog/sprites-a-partir-de-modelo-3d)
- Vasseur felt his lack of pixel-art tradition helped the look, since he was not tied to "old-school pixelart" conventions — [80.lv interview with the developers](https://80.lv/articles/interview-with-the-developers-of-dead-cells)
- The in-house renderer is documented by modders as "FBX Cruncher" — [CellPacker wiki](https://github-wiki-see.page/m/Felizolinha/CellPacker/wiki/FBX-Cruncher-GUI)
- A second deep dive on colour and backgrounds was written by Gwenaël Massé with Vasseur (the studio's two artists) — [Game Developer](https://gamedeveloper.com/production/art-design-deep-dive-giving-back-colors-to-cryptic-worlds-in-i-dead-cells-i-)

**Where to SEE it (step images / GIFs):**
- Original article "Art Design Deep Dive: Using a 3D pipeline for 2D animation in Dead Cells" (Game Developer, Jan 2018). Probable URL, not opened in this session: https://www.gamedeveloper.com/production/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-i-dead-cells-i-
- 80.lv case study with the pipeline images: https://80.lv/articles/case-study-dead-cells-character-art-pipeline
- Game Anim summary: https://www.gameanim.com/2018/01/31/dead-cells-3d-pipeline-2d-animation/

### Inferences
- The method removes the "redraw every frame when design changes" cost that defines hand pixel animation: a change of timing, weapon or costume is an edit to the 3D scene followed by a re-render.
- Hobbyists have copied the idea with free tools (Blender + a pixelating render); one indie developer says they used "the same method as Dead Cells" — [Blender Artists thread](https://blenderartists.org/t/so-i-did-a-pixel-art-game-with-blender-and-unity/1169165).
- The cost moves from drawing skill to 3D modelling/rigging/animation skill; the artist must already know 3D.

### Gaps
- Frame counts per animation, render resolution in pixels, number of keyframes, and time saved per animation: the original article reportedly discusses keyframes vs. interpolation and anticipation/recovery timing, but those passages were not returned by search and the page could not be opened. Do not quote numbers without reading the article.
- Whether/which frames were hand-retouched after render: only the generic Steam statement ("some simpler ones are hand made") was found.
- No GDC talk by Vasseur on this pipeline was found in search results.

## Hades and Hades II (Supergiant Games) and the Bastion / Transistor / Pyre lineage

### Takeaway
Hades characters are 3D models that are animated and then pre-rendered to 2D frames from many angles, displayed by a 2D engine over hand-painted 2D environments; the shipped totals published by the art director are very large (942,489 character/enemy frames). The number of angles and the frame rate were not found in any source reachable here.

### Cited Findings
- Supergiant developer statement on Steam: during development the team 3D-renders and animates many characters such as Zagreus, then generates thousands of frames of rendered animation from many different angles; that is what the player sees. Most environment art is hand-painted 2D; some "3D" animated effects are technically 2D animations in the engine — [Steam discussion, Hades II forum](https://steamcommunity.com/app/1145360/discussions/0/1738883810796606862)
- Shipped asset tally for Hades given by art director Jen Zee: 942,489 character and enemy animation frames, 32,494 FX animation frames, 1,400 environment textures, 68 models — [MCV/DEVELOP, "Behind the art of Hades"](https://mcvuk.com/business-news/behind-the-art-of-hades-we-value-artistic-integrity-and-excellence-in-artistic-craft-at-supergiant-however-were-first-and-foremost-a-game-design-lead-team/)
- Motion capture was used by animator Thinh (Thinh Ngo) as the basis for a large part of the animation — [MCV/DEVELOP](https://mcvuk.com/business-news/behind-the-art-of-hades-we-value-artistic-integrity-and-excellence-in-artistic-craft-at-supergiant-however-were-first-and-foremost-a-game-design-lead-team/)
- Jen Zee said pen-and-ink style assets were faster to produce than painterly ones (style chosen partly for production speed) — [MCV/DEVELOP](https://mcvuk.com/business-news/behind-the-art-of-hades-we-value-artistic-integrity-and-excellence-in-artistic-craft-at-supergiant-however-were-first-and-foremost-a-game-design-lead-team/)
- 3D artist Paige Carter: responsible for modelling, texturing, rigging and occasionally animating almost every 3D character, enemy and prop in Hades, working from Jen Zee's concepts and portrait art — [ArtStation](https://www.artstation.com/artwork/aYJLYz)
- Almost all NPCs start from one of two base models that are then reshaped into new characters (Paige Carter) — [Game Developer, "Learn how Supergiant brought Hades' hand-painted characters to life"](https://gamedeveloper.com/art/learn-how-supergiant-brought-i-hades-i-hand-painted-characters-to-life); Russian summary at [DTF](https://dtf.ru/id64954/238431-sozdanie-materi-nochi-process-modelirovaniya-nikty-iz-hades)
- A third-party article states that the first Hades did not use real-time 3D rendering but pre-rendered sprite frames (implying a contrast with Hades II) — [Hyperlific](https://www.hyperlific.com/articles/jen-zees-2d-defiance-and-the-hand-that-paints-hades-ii/) (secondary source, treat with caution)
- Hades II v1.0 launched on 25 September 2025 on PC, Switch and Switch 2 — [Supergiant blog](https://www.supergiantgames.com/blog/hades2-coming-sep25/); [RPG Site](https://www.rpgsite.net/news/18410-hades-2-1-0-full-release-date-switch-2-pc-cross-save-transfer-nintendo-physical-edition). Two outlets wrote 26 September ([Neowin](https://www.neowin.net/news/hades-ii-launches-out-of-early-access-in-two-weeks-on-pc-and-switch/)); the 25th is Supergiant's own date.
- Pyre is described by press as a mix of 3D models over what look like hand-painted backgrounds — [GamesBeat](https://gamesbeat.com/?p=121486)

**Where to SEE it:**
- Paige Carter's ArtStation with the Hades 3D character models: https://www.artstation.com/artwork/aYJLYz
- Game Developer article on the modelling/rigging process video: https://gamedeveloper.com/art/learn-how-supergiant-brought-i-hades-i-hand-painted-characters-to-life (also noted at [GoNintendo](https://gonintendo.com/stories/371221-supergiant-games-shows-off-the-3d-modeling-rigging-process-for))
- "The Art of Hades II with Supergiant Games' Jen Zee" (video): https://www.youtube.com/watch?v=4r9vkQ7i3Fg ; Game Informer video interview: https://gameinformer.com/exclusive-video/2024/07/05/supergiant-games-art-director-jen-zee-on-the-making-of-hades-ii
- Creative Bloq on Hades II artwork: https://www.creativebloq.com/art/digital-art/hades-ii-artwork

### Inferences
- 942,489 frames for 68 models shows the real price of pre-rendering an isometric game: every animation is multiplied by the number of facing angles, so storage/memory, not drawing labour, becomes the constraint. (The per-angle multiplier itself is not sourced.)
- The "painted" look comes from texturing 3D models to match 2D concept art plus 2D painted environments and 2D FX; the precise shader/texture method was not found in sources.

### Gaps
- Number of directions/angles per character, sprite frame rate, and render resolution for Hades: not found. Do not state a figure.
- Whether Hades II renders characters in real-time 3D or still uses pre-rendered frames: only one secondary article (Hyperlific) hints at a change; no Supergiant primary statement was retrieved.
- Whether VFX in Hades are drawn by hand frame by frame: the only sourced facts are "32,494 FX animation frames" and that effects are 2D animations in engine. Authoring method not confirmed.
- Bastion and Transistor character technique (hand-drawn vs pre-rendered 3D) and the Noclip documentary content: no source retrieved.

## Other 3D-to-sprite or 3D-with-2D-look roguelikes

### Takeaway
Several well-known roguelites that "look 2D" are in fact real-time 3D with stylised shading (Darkest Dungeon II, Curse of the Dead Gods, Ravenswatch, Rogue Legacy 2's characters); studios cite richer animation, lighting and VFX as the reason. Pre-rendering 3D to sprites is the older branch of the same idea (Donkey Kong Country, Killer Instinct).

### Cited Findings
- Darkest Dungeon II: Red Hook says rigged 3D characters allow a more sophisticated animation, VFX and lighting pipeline; rule was to use 3D only if it enhances the game's distinctive style. Character textures are hand-painted on the 3D models with the same brush shapes/parameters used in Darkest Dungeon 1; environments are drawn in 2D first and a modeller then builds geometry to support that art — [Epic Games Store interview](https://store.epicgames.com/en-US/news/darkest-dungeon-2-early-access-interview); [PC Gamer interview](https://www.pcgamer.com/interview-darkest-dungeon-2s-new-3d-look-monsters-the-narrator-and-its-surprising-aspirational-spirit)
- Darkest Dungeon II: creative director Chris Bourassa also gave "freshness" as a reason (players had become desensitised to the first game's look) — [PC Gamer](https://www.pcgamer.com/interview-darkest-dungeon-2s-new-3d-look-monsters-the-narrator-and-its-surprising-aspirational-spirit)
- Curse of the Dead Gods used 3D cel-shading with comic-book inspiration; Ravenswatch (same studio, Passtech) pushed to a more illustrative rendering with thick outlines, on the studio's home-made engine — [Passtech Games blog](https://www.passtechgames.com/ravenswatch-news/ravenswatch-artstation-blast/); [Niche Gamer](https://nichegamer.com/ravenswatch-preview)
- Rogue Legacy 2: "2.5D", 3D characters against hand-drawn backdrops (official store text) — [Steam store page](https://store.steampowered.com/app/1253920/Rogue_Legacy_2/)
- Children of Morta is NOT 3D-derived: per Dead Mage, characters are "all hand-drawn, all drawn frame by frame, pixel by pixel… with only two artists" (Amir Fassihi). Process: draw key frames, fix anatomy against a reference frame, then draw in-betweens according to the smoothness wanted; combat moves are first roughly animated with a few key frames, play-tested, then finished — [TechRaptor](https://techraptor.net/content/how-dead-mage-created-the-art-for-children-of-morta); [Engadget](https://www.engadget.com/2018-03-22-children-of-morta-hands-on-indie-xbox-gdc.html)
- Slay the Spire 2: entered Steam Early Access on 5 March 2026, built in Godot after leaving Unity — [80.lv](https://80.lv/articles/slay-the-spire-2-is-sticking-with-godot-leaving-unity-behind/); [FRVR](https://frvr.com/blog/news/slay-the-spire-2-ea-release-date-and-times). Its characters are 2D skeletal (Spine), not 3D: a modding tool exports "136+ game skeletons" from Godot Spine formats (.spatlas/.spskel) — [Nexus Mods](https://www.nexusmods.com/slaythespire2/mods/505). Mega Crit's July 2026 "Neowsletter" includes an animator's walkthrough of a boss animation — [Steam news mirror](https://op.gg/fi/slay-the-spire2/news/https%3A%2F%2Fstore.steampowered.com%2Fnews%2Fapp%2F2868840%2Fview%2F674000199448790400)
- Lineage: Donkey Kong Country (1994) sprites were produced from 3D models rendered on Silicon Graphics workstations, a method Nintendo/Rare called Advanced Computer Modelling (ACM); Killer Instinct (1994 arcade) used pre-rendered sprites and backgrounds made the same way. Pre-rendered graphics already existed (Stardust, Amiga, 1993) — [Wikipedia: Donkey Kong Country](https://en.wikipedia.org/wiki/Donkey_Kong_Country); [Time Extension, making of Killer Instinct](https://www.timeextension.com/features/the-making-of-killer-instinct-nintendos-street-fighter-and-mortal-kombat-killer); workstation cost reported as £80,000 each by [Nintendo Life](https://www.nintendolife.com/news/2014/02/donkey_kong_countrys_fate_was_determined_by_a_risky_rare_investment)

**Where to SEE it:** Ravenswatch art breakdown post: https://www.passtechgames.com/ravenswatch-news/ravenswatch-artstation-blast/ · Children of Morta art process: https://techraptor.net/content/how-dead-mage-created-the-art-for-children-of-morta · Darkest Dungeon II interview: https://store.epicgames.com/en-US/news/darkest-dungeon-2-early-access-interview

### Inferences
- There are two distinct "3D for a 2D look" routes: (a) pre-render to sprite sheets (Dead Cells, Hades 1, DKC) which keeps a 2D engine but multiplies stored frames; (b) stay real-time 3D with stylised shaders/outlines (DD2, Passtech games, Rogue Legacy 2 characters) which needs a 3D engine but stores no frames.

### Gaps
- Risk of Rain 2 (full 3D), Wizard with a Gun, and other "Hades-likes": no pipeline sources retrieved; not covered.
- Rogue Legacy 2: how the 3D characters get their cartoon outline look is not documented in what was found.
- Slay the Spire 2 full-release (1.0) date: not found; one secondary source mentions consoles "planned for 2027 after full release" ([FRVR](https://frvr.com/blog/news/slay-the-spire-2-ea-release-date-and-times)), unconfirmed.

## Hand-drawn frame-by-frame games

### Takeaway
Hollow Knight (Photoshop frames exported as PNG) and Cuphead (pencil and ink on paper, 24 fps) are the two best-documented hand-drawn cases; Cuphead's published numbers show how expensive the tradition is at full quality. For most of the other named games the technique could not be verified from reachable sources.

### Cited Findings
- Hollow Knight: art and "traditional animation" were created in Photoshop and saved as simple PNGs — [Unity case study](https://unity.com/case-study/hollow-knight)
- Hollow Knight: Ari Gibson's hand-drawn sketches were photographed with a phone and tidied up on the computer / scanned into the game — [Game Informer, "The Making of Hollow Knight"](https://www.gameinformer.com/2018/10/16/the-making-of-hollow-knight)
- Hollow Knight: the team's focus on simplicity motivated the hand-drawn 2D choice — [MCV, "When We Made… Hollow Knight"](https://mcvuk.com/when-we-made-hollow-knight/)
- Ari Gibson worked in animation (The People's Republic of Animation, Adelaide) before games — [Wikipedia: Ari Gibson](https://en.wikipedia.org/wiki/Ari_Gibson)
- Cuphead: animation plays at 24 fps while the game runs at 60 fps; every frame pencilled and inked by hand on paper, then coloured digitally in Photoshop — [Unity "Made with Unity: Cuphead"](https://unity.com/made-with-unity/cuphead); [GamesRadar, making of Cuphead](https://www.gamesradar.com/uk/the-making-of-cuphead/)
- Cuphead frame totals: about 50,000 hand-drawn and inked frames (figure tied to a Guinness record); bosses 800–1,400 frames each; Cuphead and Mugman about 1,200 each — [Intel Gaming Access](https://game.info.intel.com/gaming-access/you-wont-believe-how-many-hand-drawn-frames-of-animation-went-into-cuphead); Inverse instead reports more than 120,000 total frames — [Inverse](https://www.inverse.com/article/36647-xbox-one-cuphead-animation) (conflict: the two totals are not reconciled)
- Have a Nice Death: creative/animation director Nicolas Léger comes from film animation; says he gave up control of rhythm and staging in exchange for a set of combinable animation loops; the game is described as hand-animated in film style — [Game Rant](https://gamerant.com/have-a-nice-death-tim-burton-one-punch-man-anime-game-inspirations/); [Twinfinite interview](https://twinfinite.net/features/have-a-nice-death-interview-director-talks-early-access-fast-food-update-more/)
- Skul: The Hero Slayer is hand-made pixel art (SouthPAW's first pixel-art project), built with Aseprite and Unity's 2D Pixel Perfect camera; the Japanese version of the case study says the Aseprite / PyxelEdit animation importer saved 200 hours in one month — [Unity case study](https://unity.com/resources/skul-the-hero-slayer-case-study)
- Nine Sols: official store text says hand-drawn environments and animations, sprite-based, manga-inspired — [Steam store](https://store.steampowered.com/app/1809540/Nine_Sols/); [Xbox Wire developer article](https://news.xbox.com/en-us/2024/09/27/nine-sols-how-we-brought-a-taopunk-world-to-life/)

**Where to SEE it:** 80.lv breakdown of Hollow Knight's art style: https://80.lv/articles/breakdown-hollow-knights-art-style · Cuphead process: https://www.windowscentral.com/check-out-how-cuphead-team-makes-its-cool-looking-2d-animations and https://gamedeveloper.com/art/how-i-cuphead-i-nailed-the-look-and-feel-of-classic-1930s-cartoons · Fan-assembled Silksong sprite-sheet animations (shows how few frames each move uses): https://opencritic.com/news/15793/hollow-knight-silksong-fans-turn-new-sprite-sheet-into-hornet-animations-frame-by-frame

### Inferences
- Léger's remark is the key design constraint for any game animator: game animation must be cut into short interruptible loops, so the film animator's control of timing is traded for responsiveness.
- Cuphead's ~1,200 frames for one playable character versus Hollow Knight's simple-silhouette approach show the range inside "hand-drawn": the cost is set by frame count and design complexity, not by the technique name.

### Gaps
- Hollow Knight: frame rate, frames per animation and the "simple design to be easy to animate" claim are widely repeated but no primary source was retrieved. Not confirmed.
- Have a Nice Death: no source explicitly says "frame by frame"; Nine Sols: "hand-drawn, sprite-based" only. Spiritfall, Inkbound, Tunic: not researched/verified.
- No time-per-animation figure was found for any hand-drawn game.

## "Limited animation" approaches for small teams

### Takeaway
Card and auto-battler roguelikes mostly avoid character animation: the documented cases use 2D skeletal rigs (Slay the Spire) or shaders plus motion on cards (Balatro), and Vampire Survivors shipped with bought asset-pack sprites. Reliable primary sources on exact techniques are thin.

### Cited Findings
- Slay the Spire (1): Mega Crit made its animations in Spine (2D skeletal); the game runs animations at 30 fps; a Spine licence is cited at USD 99, with DragonBones as a free alternative exporting to Spine format — [BaseMod modding wiki](https://github-wiki-see.page/m/daviscook477/BaseMod/wiki/Custom-Character-Animations) (community source describing the shipped game)
- Balatro runs on LÖVE (Lua), not Unity — [80.lv](https://80.lv/articles/balatro-s-card-movements-shaders-recreated-in-unity). Its look relies on shaders (animated background, CRT layer) and card movement, which the community has recreated — [balatroShader.js](https://www.cssscript.com/balatro-shader-webgl/); a design analysis argues "the juice IS the game" (score animation, card physics, sound) — [Blake Crosley design guide](https://blakecrosley.com/guides/design/balatro) (secondary/opinion)
- Vampire Survivors: Luca Galante said the original sprites "came from an asset pack"; he spent about £1,100 on assets, art and music during roughly a year of early development — [PC Gamer](https://www.pcgamer.com/uk/vampire-survivors-didnt-rip-off-castlevania-sprites-after-all/); [Wikipedia mirror](https://www.wikiwand.com/en/articles/Vampire_Survivors)
- Loop Hero: main artist Dmitry "Deceiver" Karimov; team grew from two by adding an artist assistant and a programmer; the postmortem describes polish as "add a small animation here, a little movement there, redraw this panel"; overworld uses minimalist sprites — [Game Developer postmortem](https://gamedeveloper.com/design/postmortem-loop-hero); [Shacknews review](https://www.shacknews.com/article/123099/loop-hero-review-happy-death-day)
- Wildfrost: the only material found is a non-primary article that itself says the animation is "probably" interpolation-based (Unity Animator or a tween library such as DOTween) — [foro3d](https://foro3d.com/en/2026/mayo/wildfrost-en-unity-claves-tecnicas-de-su-estetica-limpia-y-legible.html) (speculation, not a developer statement)

### Inferences
- These games move the "life" from the character to the interface: cards that tilt, scale and slide, numbers that pop, screen shake, flashes and background shaders. This is cheap because it is code/tween driven and applies to every card at once, instead of costing art time per character.
- A single static illustration per unit plus tweens is the lowest-cost family and suits one-person teams; Balatro and Vampire Survivors show it does not limit commercial success.

### Gaps
- Wildfrost technique (static card art + tweens) is not confirmed by any developer source found. Do not present as fact.
- Vampire Survivors frame counts per sprite ("2–4 frames") not sourced.
- Balatro: no LocalThunk primary statement on tweening/easing was retrieved; details come from community recreations.

## Comparison of the four families (pixel frame-by-frame, hand-drawn frame-by-frame, 2D skeletal, 3D-to-2D / real-time 3D)

### Takeaway
No published benchmark comparing the four families was found; only isolated figures (Cuphead and Hades frame totals, Spine licence price, anecdotal memory reports). The comparison below is therefore mostly inference from the cases above and should be labelled as such.

### Cited Findings
- Frame-by-frame memory grows with every drawn image; a forum example: a rotation needing 10 sprites costs roughly nine more images than rotating one sprite — [Unity Discussions](https://discussions.unity.com/t/skeletal-vs-sprite-animation/682988)
- Skeletal animation reuses one set of parts and interpolates between keyframes at runtime, trading file size for CPU cost — [abratabia guide](https://www.abratabia.com/game-animation/what-is-game-animation.php)
- Spine: by default all atlas pages are loaded into memory even if only one skin is used; default in-memory format is RGBA8888; several skeletons can share one atlas — [Spine texture packer docs](https://en.esotericsoftware.com/spine-texture-packer); [Spine forum](https://esotericsoftware.com/forum/d/24638-memory-issues-with-loading-of-atlases-in-unity). One user reported ~40 MB of Spine assets using ~1 GB of app memory on iOS (single anecdote) — [Spine forum](https://ru.esotericsoftware.com/forum/d/28169-ios-sdk-spineview-using-up-a-lot-of-memory)
- Pre-rendered sprites need a new image for each frame and every angle — [Unity Discussions](https://discussions.unity.com/t/video-texture-vs-3d-models-which-is-more-expensive/671930); scale example: Hades shipped 942,489 character/enemy frames from 68 models — [MCV/DEVELOP](https://mcvuk.com/business-news/behind-the-art-of-hades-we-value-artistic-integrity-and-excellence-in-artistic-craft-at-supergiant-however-were-first-and-foremost-a-game-design-lead-team/)
- Hand-drawn at full film quality: Cuphead ~1,200 frames for one playable character, 800–1,400 per boss — [Intel Gaming Access](https://game.info.intel.com/gaming-access/you-wont-believe-how-many-hand-drawn-frames-of-animation-went-into-cuphead)
- Hand pixel animation with a tiny team: Children of Morta, two artists, every frame by hand — [Engadget](https://www.engadget.com/2018-03-22-children-of-morta-hands-on-indie-xbox-gdc.html)
- A studio write-up of choosing a 2D character toolchain (Blightbound, Ronimo) exists as a further reference — [Game Developer](https://www.gamedeveloper.com/programming/finding-a-suitable-toolchain-for-animating-blightbound-s-2d-characters) (not opened)

### Inferences
(All rows are inference from the cited cases, not published measurements.)

| Family | Cost of each new animation | Cost of changing design / adding equipment | Memory | Skills needed | Examples |
|---|---|---|---|---|---|
| Pixel frame-by-frame | Every frame drawn; low resolution keeps each frame quick | Redraw all affected frames | Low (small images) | Pixel drawing + animation | Children of Morta, Skul |
| Hand-drawn frame-by-frame (HD) | Highest per frame | Redraw all affected frames | High (large images per frame) | Classical animation | Cuphead, Hollow Knight |
| 2D skeletal (Spine etc.) | Low: move bones, no new drawings | Low: swap part images / skins | Low for art, atlas handling matters | Rigging; weaker for turns in depth | Slay the Spire 1 and 2 |
| 3D pre-rendered to sprites | Low once model and rig exist | Low: edit 3D, re-render | Very high if many angles (Hades), moderate for side view (Dead Cells) | 3D modelling, rigging, animation + render tool | Dead Cells, Hades, DKC |
| Real-time stylised 3D | Low once model and rig exist | Lowest; no re-render | No stored frames | 3D plus shaders, 3D engine | Darkest Dungeon II, Ravenswatch |
| Static art + tweens/shaders | Near zero per character | One image | Minimal | Programming "juice" | Balatro, card roguelikes |

- For a solo hobbyist making a 2D browser game, the decision mostly depends on existing skill: a 3D pipeline only pays off if he can already model and rig; otherwise skeletal or tween-driven limited animation gives the best result per hour.

### Gaps
- No source gives cost per animation in hours or money for any family; no controlled memory comparison exists in what was found.
- Rows in the table marked by examples only; treat as a reasoning aid, not as measured data.
