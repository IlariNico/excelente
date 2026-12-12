# Excelente: aprendé Excel jugando

Juego web con 13 lecciones interactivas para aprender Excel paso a paso: celdas, formato, fórmulas, ordenar, filtros, formato condicional, SI / CONTAR.SI / SUMAR.SI y gráficos.

**Jugar:** https://ilarinico.github.io/excelente/

Es HTML, CSS y JavaScript sin dependencias ni compilación. El progreso se guarda en el navegador de cada alumna.

Proyecto educativo independiente, sin relación con Microsoft.

## Probarlo en tu compu

```
python -m http.server 8765
```

Las pruebas están en `tests/`: se cargan en la consola del navegador y se corren con `await E2E.run()` y `await NEG.autoHelp()`.
