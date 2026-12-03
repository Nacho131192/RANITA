# Viabilidad de crear juegos y apps móviles con Claude / IA siendo desarrollador solo (2025–2026)

Notas de investigación. Fecha de redacción: 2026-12-03. La mayoría de fuentes son blogs y medios secundarios; donde hay fuente primaria (Apple, Google, Poki, Telegram, RevenueCat) se indica. Las cifras de ingresos de casos de éxito son en general autodeclaradas.

## 1. ¿Qué stacks funcionan mejor con Claude/LLMs para juegos y apps, y por qué?

### Takeaway
El consenso informal (2026) favorece stacks basados en texto plano y con mucho código público: web (HTML5/JS/TS con Phaser o Three.js) y Godot (GDScript, escenas en texto) para juegos; React Native + Expo (TypeScript) para apps. Unity funciona peor con agentes de código porque sus escenas/prefabs son YAML denso con GUIDs. No existe ningún benchmark riguroso que compare la calidad de Claude entre motores: todo es opinión o experiencia individual.

### Cited Findings
- Un análisis de mediados de 2026 recomienda combinar una herramienta agéntica basada en texto como Claude Code con motores cuyos archivos de proyecto son texto plano, citando Godot y stacks web como Phaser — [Medium, chierhu](https://chierhu.medium.com/ai-coding-tools-for-video-game-development-a-first-principles-analysis-of-what-actually-works-90dfa10edd13)
- Desarrollador indie (mistyhx, 19 mar 2026) que migró de Unity a Godot 4.2 usando Claude Code reporta mejor código en Godot por: archivos de escena/recursos en texto legible (Unity = YAML con GUIDs/fileIDs), GDScript es un lenguaje pequeño y específico, convenciones únicas (signals, scene tree) y diffs limpios. Caveats: GDScript tiene menos corpus de entrenamiento y la IA a veces inventa idioms de Python; Unity sigue mejor para 3D pesado/consolas. Es experiencia de una persona, no estudio controlado — [DEV Community](https://dev.to/mistyhx/why-ai-writes-better-game-code-in-godot-than-in-unity-10hf)
- Otros artículos defienden Godot para agentes de IA — [DEV, abagames](https://dev.to/abagames/godot-is-well-suited-for-game-development-with-ai-coding-agents-2lcm); [DEV, ziva](https://dev.to/ziva/why-godots-architecture-makes-it-the-best-engine-for-ai-assisted-development-5e8f)
- Godot es gratuito y open source (MIT); Phaser (MIT) es la opción para juegos de navegador y web móvil; Unity sigue siendo la opción "segura" por ecosistema de assets y soporte multiplataforma/consola — [Seele (vendor)](https://www.seeles.ai/resources/blogs/best-game-engines-indie-developers-2026); [Juego Studio](https://juegostudio.com//blog/best-game-engines); [Summer Engine (vendor)](https://www.summerengine.com/blog/best-ai-game-engine)
- Caso fly.pieter.com: construido en vanilla HTML/JS + Three.js con Cursor/Claude — [DEV Community](https://dev.to/promptway/he-built-a-flight-simulator-in-three-hours-and-hit-1m-a-year-in-17-days-then-it-went-to-zero-1b1l); [Sorceress](https://sorceress.games/blog/real-vibe-coding-apps-what-indies-built-in-2026)
- Apps: varias fuentes se inclinan por React Native + Expo para trabajo con IA por volumen de código JS/TS en datos de entrenamiento y una única base TypeScript para iOS y Android (argumento de Expo, vendor). Contraargumento citado: "React Native tiene mejor estrategia, Flutter mejor ejecución" (SoftTeco vía Nucamp). Flutter AI Toolkit / Firebase AI Logic GA en Google I/O 2026 — [Expo](https://expo.dev/articles/choosing-a-mobile-stack/which-mobile-stack-for-ai-coding-agents); [Nucamp](https://www.nucamp.co/blog/react-native-vs-flutter-in-2026-which-cross-platform-framework-wins)
- No hay estudio controlado publicado que compare RN vs Flutter con agentes de IA — [Expo](https://expo.dev/articles/choosing-a-mobile-stack/which-mobile-stack-for-ai-coding-agents)

### Inferences
- Para juegos casuales 2D orientados a web + móvil, la ruta de menor fricción con Claude es HTML5/TS (Phaser/PixiJS/Kaplay) → publicar en portales web (Poki/CrazyGames) → envolver con Capacitor para tiendas. Todo es texto, se prueba en navegador y Claude puede iterar rápido. (Inferencia; no encontré fuente específica sobre Capacitor+IA.)
- Godot es la mejor opción si se quiere un motor "de verdad" con export nativo; Unity solo si el dev ya domina Unity/C# o necesita 3D serio.
- Para apps no-juego (utilidades, suscripción): Expo + RevenueCat es la combinación más citada.

### Gaps
- No encontré datos fiables específicos sobre Kaboom/Kaplay, PixiJS o Capacitor/Cordova con asistentes IA (sólo inferencia).
- No hay benchmarks independientes Claude-por-motor; todas las afirmaciones son anecdóticas o de vendors (Summer Engine, Seele, Expo).

## 2. ¿Qué tipos de juego/app son realistas vs difíciles con IA? ¿Y arte/audio?

### Takeaway
Realista: juegos 2D de alcance pequeño con lógica acotada (puzzle, arcade, idle, palabras, cartas, hiper/híbrido-casual) y apps de utilidad sencillas. Difícil: multijugador en tiempo real, juegos con muchas máquinas de estado/sistemas interconectados (metroidvania, RPG), física compleja y proyectos grandes, porque los agentes pierden contexto, introducen deuda técnica y regresiones. Los proyectos fallan sobre todo cuando el desarrollador no entiende el motor/lenguaje y no revisa el código.

### Cited Findings
- Post-mortem (Godot Forum, 23 abr 2026): intento de vibe-codear un metroidvania sin conocer Godot/GDScript, con Gemini, Replit, Cursor, Continue, Cline y MCP de Godot. Arranque rápido (jugador con salto, escaleras, guardado en 3–4 h), luego el combate/enemigos se rompió; el "state machine" era una variable global con la lógica aún en el script del jugador; los agentes no manejaban más de 2–3 scripts a la vez; ~40 h y proyecto abandonado. Lección: hay que conocer el motor para dirigir y revisar a la IA — [Godot Forum](https://forum.godotengine.org/t/post-mortem-of-my-failed-attempt-to-vibe-code-a-metroidvania-game/137567)
- Resumen de hilos de Reddit: problemas recurrentes de funciones duplicadas, gestión de estado conflictiva y paradigmas mezclados; consenso = vibe coding como metodología de prototipado, no de producción — [Morph (resumen de Reddit)](https://www.morphllm.com/reddit-vibe-coding)
- El multijugador fiable exige timing y gestión de estado precisos que los scripts generados por IA rara vez manejan bien; tras decenas de prompts el sistema "pierde la visión global" — [Nilo](https://www.nilo.io/articles/common-vibe-coding-mistakes-3d); [DEV, as1as](https://dev.to/as1as/the-limits-of-vibe-coding-what-nobody-tells-you-after-the-honeymoon-phase-4c44)
- El "último 20%" (auth, pagos, abuso, onboarding) consume la mayor parte del tiempo; apps sin revisión de código colapsan hacia la 3ª–4ª feature; cita de un estudio de Carnegie Mellon con +41% de complejidad en código asistido por IA (dato vía fuente secundaria) — [Sorceress](https://sorceress.games/blog/real-vibe-coding-apps-what-indies-built-in-2026)
- Contraejemplo: fly.pieter.com (3D multijugador simple en navegador) sí se hizo con IA, pero tuvo que ampliar servidores; WW2 Dogfight Arena tuvo que ampliar capacidad dos veces en sus primeros 10 días — [Sorceress](https://sorceress.games/blog/real-vibe-coding-apps-what-indies-built-in-2026)
- Arte/IA — itch.io exige a los creadores de assets declarar uso de IA generativa (etiquetas "AI Generated"/"No AI", filtrables por compradores) — [PC Gamer](https://pcgamer.com/software/platforms/indie-distribution-platform-itch-io-now-requires-asset-creators-to-disclose-the-use-of-generative-ai-in-their-work); [Game Developer](https://gamedeveloper.com/production/itch-wants-asset-creators-to-disclose-when-they-ve-used-generative-ai)
- Steam: disclosure de IA desde ene 2024; en ene 2026 Valve reescribió el formulario para centrarlo en contenido IA que ve el jugador; herramientas internas (asistentes de código) ya no se declaran. Entre ~20% y 24% de los lanzamientos de 2025 declararon IA generativa (cifras varían por fuente) — [PC Gamer](https://www.pcgamer.com/software/ai/steam-updates-ai-disclosure-form-to-specify-that-its-focused-on-ai-generated-content-that-is-consumed-by-players-not-efficiency-tools-used-behind-the-scenes/); [VGC](https://www.videogameschronicle.com/news/valve-has-significantly-rewritten-steams-rules-for-how-developers-much-disclose-ai-use); [VGC 800%](https://www.videogameschronicle.com/news/steam-games-disclosing-generative-ai-use-are-up-800-this-year/)
- Hay rechazo cultural notable: medios hablan de la etiqueta "No AI" como paso contra el "AI slop" — [Creative Bloq](https://www.creativebloq.com/3d/video-game-design/itch-ios-no-ai-tag-is-a-positive-step-in-the-battle-against-ai-slop)

### Inferences
- Usar Claude para el código no exige disclosure en Steam (desde ene 2026); el riesgo reputacional está en el arte/audio IA visible. Una estrategia prudente: código con IA + packs de assets libres/CC0 o arte propio simple; IA generativa para assets solo con revisión y declarándolo.
- Géneros más viables: puzzle, merge/idle, palabras, cartas/solitario, arcade de una mecánica, juegos de navegador tipo .io simple. Menos viables: MMO, multijugador competitivo con netcode, 3D con física, RPG con mucho contenido.

### Gaps
- No encontré fuentes cuantitativas sobre tasas de éxito por género con IA. Fuentes de assets gratuitos (Kenney, OpenGameArt) no fueron verificadas en esta ronda.

## 3. Pasos y costes de publicación; políticas sobre apps IA/"spam"; requisitos de portales web

### Takeaway
Costes de entrada bajos: Apple 99 USD/año, Google Play 25 USD una vez, portales web (Poki, CrazyGames) gratis. Barreras reales: (a) Google exige a cuentas personales nuevas un test cerrado con ≥12 testers durante 14 días seguidos; (b) Apple endureció en junio 2026 la guía 4.3 contra apps "indistinguibles" o de categorías saturadas, lo que golpea de lleno a clones vibe-codeados; (c) Poki y CrazyGames son curados y rechazan clones/reskins/prototipos.

### Cited Findings
- Apple Developer Program: 99 USD/año; Google Play: 25 USD únicos — [RevenueCat](https://www.revenuecat.com/blog/engineering/app-store-fees); [Paddle](https://www.paddle.com/blog/app-store-fees)
- Comisiones Apple: 30%, o 15% en el Small Business Program (<1M USD/año) y 15% en suscripciones que cumplen requisitos — [Apple](https://developer.apple.com/programs/whats-included/?product=WM); [RevenueCat](https://www.revenuecat.com/blog/engineering/small-business-program). Google: 15% en el primer 1M USD/año y suscripciones al 15%; una fuente menciona una reestructuración en junio 2026 no verificada — [SplitMetrics](https://splitmetrics.com/blog/google-play-apple-app-store-fees/)
- Google Play (fuente primaria): cuentas personales creadas después del 13 nov 2023 deben hacer un test cerrado con al menos 12 testers suscritos de forma continua durante los 14 días previos a solicitar acceso a producción; las cuentas de organización están exentas — [Google Play Console Help](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en); [Android Authority](https://www.androidauthority.com/google-play-app-testing-requirement-3510580)
- Primer lanzamiento en cuenta personal nueva ≈ 3 semanas en total; si se pierde un tester el contador puede reiniciarse (guías de terceros); existe un mercado de "12 testers" en Fiverr — [DEV](https://dev.to/theionproject/the-12-tester-rule-that-quietly-adds-two-weeks-to-your-first-google-play-launch-4bp3); [RevenueCat](https://www.revenuecat.com/blog/engineering/google-play-14-day/); [Fiverr](https://fiverr.com/zero_log/provide-12-closed-testers-and-guarantee-play-store-release)
- Apple, 9 jun 2026: la guía 4.3(b) ahora pide no enviar apps "indistinguishable from what's already widely available"; nuevas apps de citas, linterna, efectos de sonido, fondos de pantalla, temporizadores simples y adivinación no se aceptan salvo experiencia "meaningfully different"; Apple puede retirar apps existentes que no se actualicen o no atraigan clientes; envíos repetidos pueden suponer expulsión del Developer Program — [MacRumors](https://macrumors.com/2026/06/09/app-store-guidelines-low-quality-apps/); [9to5Mac](https://9to5mac.com/2026/06/09/apple-tightens-app-review-guidelines/)
- El texto de Apple no menciona "IA" en la 4.3; el vínculo IA→rechazo es inferido por terceros — [newly.app](https://newly.app/guides/guideline-4-3-spam-rejection); en cambio otro artículo la llama "el asesino nº1 de apps hechas con IA en 2026" — [DEV](https://dev.to/russel_dsouza_bd584a3cb2a/why-your-ai-built-app-wont-pass-app-store-review-in-2026-and-7-fixes-that-work-38oc). En foros, Apple cita como desencadenantes plantillas compradas y apps similares en varias cuentas — [Apple Developer Forums](https://developer.apple.com/forums/thread/811632)
- Marzo 2026: Apple bloqueó actualizaciones de apps de "vibe coding" (Replit, Vibecode) hasta que hicieran cambios (afecta a apps que generan apps, no a apps hechas con IA) — [MacRumors roundup](https://www.macrumors.com/roundup/app-store-review-guidelines/)
- Poki (fuente primaria): curado a mano; requisitos: soporte escritorio/móvil/tablet, canvas 16:9, SDK con gameplayStart/Stop, commercialBreak/rewardedBreak, sin peticiones externas, jugable con adblock e incógnito, sin anuncios externos ni splash, carga rápida ("los jugadores se van si tarda más de 10 s"), solo el sistema de anuncios de Poki; IAP desaconsejados — [Poki Developers](https://developers.poki.com/guide/requirements-quality); [Poki SDK](https://sdk.poki.com/)
- CrazyGames: subida HTML5/Unity WebGL, QA humano 1–2 días; carga inicial ≤50 MB, build ≤250 MB, ≤1.500 archivos; PEGI 12; clones/reskins/asset flips rechazados ("looks like a prototype"); Basic Launch sin monetización ~2 semanas midiendo retención → Full Launch con SDK y monetización; sin exclusividad — [Cinevva (secundaria)](https://app.cinevva.com/guides/publish-game-crazygames); [CrazyGames docs](https://docs.crazygames.com/requirements/intro/)
- Telegram Mini Apps: bots/mini apps pueden vender bienes digitales con Stars y ofrecer suscripciones; >500M usuarios interactúan con mini apps/bots al mes (cifra de Telegram); programa de afiliados desde dic 2024 — [Telegram blog](https://telegram.org/blog/fullscreen-miniapps-and-more/ru?setln=en); [Telegram Stars](https://telegram.org/blog/telegram-stars/kk?setln=en); [PhoneArena](https://phonearena.com/news/telegram-affiliate-programs-sticker-search-collages_id165591)

### Inferences
- Para un dev solo, la ruta web (Poki/CrazyGames/itch.io) evita el test de 12 testers y la revisión 4.3 y sirve para validar retención antes de pagar Apple. Pero el filtro de calidad de portales es real.
- Las apps "clon de categoría saturada" hechas rápido con IA son exactamente lo que Apple está cerrando desde junio 2026.

### Gaps
- No verifiqué en fuente primaria las comisiones de Google 2026 ni la conversión de Stars a TON/fiat (una guía estima 1 Star ≈ 0,013–0,015 USD, no verificado).
- No investigué en detalle itch.io (publicación gratuita, revenue share configurable) — sin fuente en esta ronda.

## 4. Casos documentados de juegos/apps hechos con IA (2025–2026) y límites/fracasos

### Takeaway
Hay éxitos reales pero muy sesgados por audiencia previa: fly.pieter.com (Pieter Levels) es el emblema, y su ingreso dependió de patrocinios/compras únicas que luego cayeron. Los casos que sostienen ingresos son apps de suscripción en nichos con distribución. La distribución, no la construcción, es el cuello de botella.

### Cited Findings
- fly.pieter.com: lanzado feb 2025, construido en ~3 h con Cursor (+Claude) en vanilla JS/Three.js; 67K USD MRR día 13; 87K USD MRR (~1M ARR) día 17; monetización por anuncios in-game (dirigibles, vallas) y compra de F-16 por 29,99 USD — [levels.io](https://levels.io/full-multiplayer-python-websockets-game-ai); [DEV](https://dev.to/promptway/he-built-a-flight-simulator-in-three-hours-and-hit-1m-a-year-in-17-days-then-it-went-to-zero-1b1l)
- Cifras posteriores contradictorias: ~138K USD/mes en nov 2025 según blogs secundarios — [Sorceress](https://sorceress.games/blog/real-vibe-coding-apps-what-indies-built-in-2026); [Vibe Code HQ](https://vibecodehq.pages.dev/blog/levelsio-flight-simulator-one-year-vibe-coding) — vs. "$0/m" en la bio de Levels a mediados de 2026 según otro blog (no verificado con estados financieros) — [DEV](https://dev.to/promptway/he-built-a-flight-simulator-in-three-hours-and-hit-1m-a-year-in-17-days-then-it-went-to-zero-1b1l). 404 Media: "~50.000 USD/mes. El tuyo probablemente no" — [404 Media](https://404media.co/this-game-created-by-ai-vibe-coding-makes-50-000-a-month-yours-probably-wont)
- Levels tenía 600K+ seguidores en X, factor clave de viralidad — [Indie Hackers](https://www.indiehackers.com/post/pieter-levels-used-ai-to-build-a-viral-flight-simulator-in-3-hours-with-no-background-in-game-development-7CPfMr1yRLEwH6cC8xhE)
- WW2 Dogfight Arena (Nicolas Zullo, 2025): ~20 h con Cursor + Claude Sonnet 3.7 + Grok 3, ~500 prompts, ~20 € en agentes; ~2.000 €/mes en patrocinios las primeras semanas; 45.000 jugadores en la primera semana — [Sorceress](https://sorceress.games/blog/real-vibe-coding-apps-what-indies-built-in-2026)
- Stoppr (app, 2025): ~2,5 semanas con Cursor, clonando el flujo de otra app (Quitter) hacia otro nicho; 5K USD primer mes, >12K USD MRR al 5º mes, 60K descargas, ~900 suscriptores — [Sorceress](https://sorceress.games/blog/real-vibe-coding-apps-what-indies-built-in-2026)
- 5 de 6 casos de éxito analizados tenían audiencia, distribución barata o conocimiento de dominio; "el agente construye el producto, no el mercado" — [Sorceress](https://sorceress.games/blog/real-vibe-coding-apps-what-indies-built-in-2026)
- Fracaso documentado: metroidvania en Godot abandonado tras ~40 h (ver sección 2) — [Godot Forum](https://forum.godotengine.org/t/post-mortem-of-my-failed-attempt-to-vibe-code-a-metroidvania-game/137567)

### Inferences
- Lección: ingresos de patrocinio/compra única por viralidad son efímeros; suscripciones o ingresos recurrentes por anuncios en portales son más estables.
- Sin audiencia propia, un dev solo debería apoyarse en el tráfico de portales (Poki/CrazyGames) o en ASO de nicho, no en viralidad.

### Gaps
- Casi todas las cifras son autodeclaradas o de blogs secundarios. No encontré casos verificados de juegos móviles nativos (App Store/Play) hechos mayormente con Claude Code con ingresos auditados.

## 5. Benchmarks de monetización para indies pequeños

### Takeaway
Rewarded video es el formato con mayor eCPM y banners el menor; EE. UU./Europa occidental/Japón/Corea pagan mucho más que LATAM/Asia emergente. En portales web el reparto típico citado es 50/50 (Poki, tráfico de Poki) y ~60% ads / 70% IAP para el dev (CrazyGames, términos de jam, no generales). En suscripciones, el mercado está polarizado y solo ~17% de apps nuevas superan 1.000 USD/mes.

### Cited Findings
- eCPM orientativos (Playwire, sep 2025, vendor sin fuente de datos): tier-1 — banner 0,50–1,50 USD, interstitial 5–8 USD, rewarded 15–30 USD; media global — 0,20–0,80 / 2,50–5 / 8–18 USD — [Playwire](https://www.playwire.com/blog/admob-ecpm-benchmarks-what-publishers-should-expect)
- Appodeal (Q4 2024, 100K+ apps): rewarded lidera, banner el más bajo; iOS rinde más en NA/Europa, Android en APAC/LATAM — [Appodeal](https://appodeal.com/the-mobile-ecpm-report-updated-q4-2024-view)
- TopOn H1 2025: orden rewarded > interstitial > splash > native > banner; mejores mercados HK/Macao/Taiwán, Japón, Corea, Europa/NA — [TopOn](https://mores.toponad.com/reports/TopOn%20Global%20Mobile%20Games%20Monetization%20Report%20_%202025%20H1.pdf)
- AdMob ofrece benchmarks por país dentro de la cuenta ("Trends and benchmarks", opt-in); no hay tabla pública 2025 — [AdMob Help](https://support.google.com/admob/answer/10979428?hl=en)
- Poki: si el usuario llega vía Poki.com o su marketing, reparto 50/50; existe opción no exclusiva con licencia fija única — [Poki SDK](https://sdk.poki.com/); [Poki deals](https://sdk.poki.com/deals). Playgama afirma que Poki negocia por título (contradicción parcial) — [Playgama](https://playgama.com/blog/business-faqs/poki-vs-crazygames-vs-gamedistribution-revenue-share/)
- CrazyGames: no publica porcentaje general; 60% ads / 70% IAP según términos de una jam de GameMaker 2026; pago mensual vía Tipalti desde 100 €; NET 60 formal — [Cinevva](https://app.cinevva.com/guides/publish-game-crazygames); [Playgama](https://playgama.com/blog/business-faqs/poki-vs-crazygames-vs-gamedistribution-revenue-share/)
- RevenueCat State of Subscription Apps 2026 (115K+ apps, >16B USD): top 25% creció MRR +80% interanual, bottom 25% cayó −33%; lanzamientos mensuales de apps de suscripción de ~2.000 (ene 2022) a 14.700 (ene 2026); apps anteriores a 2020 generan 69% de los ingresos; solo 17% de apps nuevas de 2025 superaron 1.000 USD/mes (19% en 2024); paywall convierte ~6x más que freemium; planes anuales renuevan 83,4% vs ~39,2% mensuales — [RevenueCat](https://www.revenuecat.com/state-of-subscription-apps-2026/); [9to5Mac](https://9to5mac.com/2026/03/04/new-report-looks-into-the-sustainability-of-the-subscription-app-market-for-2026/); [SaaStr](https://saastr.com/the-top-10-learnings-from-revenuecats-state-of-subscription-apps-how-115000-mobile-apps-deliver-16b-in-revenue-whats-working-whats-quietly-killing-growth)
- Apps de IA ganan 41% más por usuario pero sufren 30% más churn (RevenueCat vía PPC Land) — [PPC Land](https://ppc.land/ai-apps-earn-41-more-per-user-but-churn-30-faster-revenuecat-finds/)
- Telegram: comisión 0% citada por algunos frente a ~30% por otros (contradicción); 1 Star ≈ 0,013–0,015 USD (estimación no verificada) — [DEV ton-adoption](https://dev.to/ton-adoption/monetizing-telegram-mini-apps-stars-revenue-and-ton-payments-24fk); [DEV automate_ai](https://dev.to/automate_ai/complete-guide-to-telegram-mini-apps-in-2026-40b0)

### Inferences
- El aumento de ~7x en lanzamientos de apps de suscripción (2022→2026), coherente con la facilidad de construir con IA, implica más competencia y menor probabilidad de éxito individual: construir es barato, destacar no.
- Para un juego casual sin audiencia, el ingreso esperable inicial es bajo (decenas a cientos de USD/mes) salvo que un portal lo destaque; esto es inferencia, no dato.

### Gaps
- No encontré benchmarks públicos de ingresos medios por juego en Poki/CrazyGames ni eCPM específicos de web games 2026.
- No hay cifras primarias de AppLovin MAX por país.
