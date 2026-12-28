# Países y banderas

Juegos de geografía en español con 197 países: fichero de cartas y mapamundi, ordena, mapa ciego, quién es quién, rutas por fronteras, ¿cuánto cabe? y ranking mundial. En modo exploración, solitario o competitivo por turnos.

**Jugar:** https://jlsernagil.github.io/paises-y-banderas/

## Cómo funciona

Es una web estática, sin compilación ni servidor. Para probarla en local, ejecuta `python3 -m http.server` en esta carpeta y abre `http://localhost:8000`.

- `*.json`: datos de países, banderas, siluetas y mapamundi.
- `nucleo.js`, `mapa.js`, `modos.js`, `factores.js`: piezas comunes.
- El resto de `.js`: un archivo por juego.

## Créditos

- Datos de países: [mledoze/countries](https://github.com/mledoze/countries), licencia ODbL 1.0. La base de datos derivada (`paises.json`) se ofrece con la misma licencia.
- Población: Banco Mundial, CC BY 4.0.
- Relieve, costas, esperanza de vida y PIB: CIA World Factbook.
- Mapas y siluetas: Natural Earth.
- Banderas: [hampusborgos/country-flags](https://github.com/hampusborgos/country-flags) y [flag-icons](https://github.com/lipis/flag-icons) (MIT).
- Nombres de monedas: Unicode CLDR.
