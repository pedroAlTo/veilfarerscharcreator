# VeilFarers · 16 de diciembre de 2026

La edición 12.8 procede de VeilFarers_12.8_Handover_TierDC.zip. Se distribuyen únicamente los cinco PDF originales bajo public/download. Se han cotejado sus SHA-256 con el ZIP y actualizado los dos catálogos, Downloads, los dos botones de cada libro, los metadatos, la analítica y los enlaces por página del Corebook en las secciones y en Behind the Veil. Los enlaces históricos siguen disponibles. Hearts in the Void sigue siendo la aventura 1.0. First Crossing 1.1, los mapas, la ayuda de mesa, las cartas y las fichas mantienen sus versiones. Esta entrega no cambia la lógica del creador de personajes ni del VTT.

La portada abre el aviso de libros y después ofrece la invitación. El formulario se gestiona por separado en Netlify Forms como veilfarers-invitation. El enlace directo es /#invitation. La programación, las pausas, la gestión de solicitudes y el cierre se explican en docs/CTA_LAUNCH.md. Mantener el anuncio sin revelar la sorpresa. No se envían invitaciones automáticamente.

## Combate espacial en la web · 12.8

El texto de Behind the Veil en inglés y español se mantiene en scripts/build-space-combat-article.mjs. Ejecutar node scripts/build-space-combat-article.mjs tras editarlo. Portada, índice y Corebook enlazan la revisión. Referencias de juego en el capítulo 17 del Corebook, pp. 160–169, y Rust & Steel, pp. 175–176 y 210–211. Usar las reglas de esos capítulos para el daño naval. El Markdown editorial del Corebook en current_canon aún incluye la tabla fija antigua en Sacred System Bible, sección 7. Esa tabla contradice el capítulo 17 y el ejemplo del misil. No se ha modificado el ZIP.

La demo y la enciclopedia comparten public/space-combat-model.mjs. Demo de puntería manual con rondas de seis segundos, cinco perfiles comunes (9, 20, 27, 36 y 47 Hull), daño por MR, absorción por arco, penetración, umbrales propios, Overkill por cada 10 sobre Severe efectivo y blindaje de Tier 4 después del cálculo. Plasma anula una regeneración. La demo simplifica Heat y movimiento. Los impactos se deciden por colisión. Los Spotlights, tiradas de ataque, bandas, alcance, límites de las monturas, Sensor Lock y System Damage opcional se explican para mesa. El VTT queda aparte.

En public/encyclopedia.html y public/reference-data/encyclopedia-quick.json se actualizaron las entradas navales afectadas y las calculadoras. El resto de la enciclopedia conserva sus fuentes originales. Comprobar Sensor Lock en Tier 4 (DC 25), MR ×3 contra ×2 (−2) o ×1 (−2 y Desventaja) y misil de 22 físicos contra la Corvette 6/12 (20 → 16 con arco vacío, 20 → 17 con seis Slots). La etiqueta Capital aplica el ajuste de tamaño una sola vez. Las pruebas están en tests/space-combat-*.test.mjs.

Verificar con Node 24, node scripts/sync-downloads.mjs --check, node scripts/verify-deploy.mjs y node --test "tests/*.mjs" "tests/*.mts". Se revisaron las presentaciones a 1440 y 390 píxeles en Chrome, la navegación, los enlaces de cada libro y el formulario con respuestas simuladas de error y éxito. La prueba local no guarda direcciones en producción.

---

# VeilFarers continuation — 11 September 2026

Release v59.82: books 12.06, First Crossing 1.1, revised notice order, consistent controls, larger 2d12, golden ribbon backgrounds, new download illustrations, Charon’s Refuge from the original reference with 84 individually traced window panes and a particle starfield.

Working source: `site/`, branch `codex/hearts-briefing-continue`. GitHub remote: `github`. The `origin` remote retains the recovered local source location.

Run validation with a current Node runtime: `node scripts/verify-deploy.mjs` and `node --test "tests/*.mjs" "tests/*.mts"`. Browser scripts use the bundled Playwright runtime and local preview on port 8892.

Preview: http://127.0.0.1:8892/

See `docs/RELEASE_12_06.md` and `docs/CTA_LAUNCH.md`. The survey stays dormant. No changes to authentication, protected tools or game rules.
