/* Datos centrales: ventas de 4°B para el viaje de egresadas */
(function () {
  const HEAD = ['Semana', 'Vendedora', 'Producto', 'Categoría', 'Cantidad', 'Precio', 'Total', 'Pago'];
  // Semana, Vendedora, Producto, Categoría, Cantidad, Precio, Pago
  const ROWS = [
    [1, 'Sofi', 'Pulseras', 'Accesorios', 4, 1500, 'Efectivo'],
    [1, 'Martina', 'Brownies', 'Comida', 10, 1200, 'Transferencia'],
    [1, 'Valen', 'Stickers', 'Deco', 12, 500, 'Efectivo'],
    [1, 'Cami', 'Velas', 'Deco', 2, 3500, 'Transferencia'],
    [1, 'Lu', 'Cookies', 'Comida', 15, 800, 'Efectivo'],
    [2, 'Juli', 'Llaveros', 'Accesorios', 3, 2000, 'Transferencia'],
    [2, 'Sofi', 'Brownies', 'Comida', 8, 1200, 'Efectivo'],
    [2, 'Martina', 'Pulseras', 'Accesorios', 6, 1500, 'Transferencia'],
    [2, 'Valen', 'Velas', 'Deco', 1, 3500, 'Efectivo'],
    [2, 'Cami', 'Cookies', 'Comida', 20, 800, 'Efectivo'],
    [3, 'Lu', 'Stickers', 'Deco', 9, 500, 'Transferencia'],
    [3, 'Juli', 'Pulseras', 'Accesorios', 5, 1500, 'Efectivo'],
    [3, 'Sofi', 'Velas', 'Deco', 3, 3500, 'Transferencia'],
    [3, 'Martina', 'Llaveros', 'Accesorios', 2, 2000, 'Efectivo'],
    [3, 'Valen', 'Brownies', 'Comida', 12, 1200, 'Transferencia'],
    [4, 'Cami', 'Stickers', 'Deco', 7, 500, 'Efectivo'],
    [4, 'Lu', 'Llaveros', 'Accesorios', 4, 2000, 'Transferencia'],
    [4, 'Juli', 'Cookies', 'Comida', 9, 800, 'Efectivo'],
    [4, 'Sofi', 'Stickers', 'Deco', 10, 500, 'Transferencia'],
    [4, 'Martina', 'Cookies', 'Comida', 6, 800, 'Efectivo']
  ];
  const NAMES = ['Sofi', 'Martina', 'Valen', 'Cami', 'Lu', 'Juli'];
  const WIDTHS = [64, 84, 84, 90, 72, 78, 86, 104, 84, 84, 84, 84, 84, 84, 84, 84];

  /* opciones:
     total: 'value' | 'formula' | 'empty' | 'first'
     styled: encabezado con negrita y color
     money: formato moneda en Precio y Total  */
  function build(o = {}) {
    const m = new Model(40, 16);
    m.colW = WIDTHS.slice();
    const total = o.total || 'value';
    HEAD.forEach((h, c) => m.setRaw(0, c, h));
    ROWS.forEach((row, i) => {
      const r = i + 1;
      const [sem, ven, prod, cat, cant, pre, pago] = row;
      m.setRaw(r, 0, String(sem)); m.setRaw(r, 1, ven); m.setRaw(r, 2, prod); m.setRaw(r, 3, cat);
      m.setRaw(r, 4, String(cant)); m.setRaw(r, 5, String(pre)); m.setRaw(r, 7, pago);
      if (total === 'value') m.setRaw(r, 6, String(cant * pre));
      else if (total === 'formula' || (total === 'first' && r === 1)) m.setRaw(r, 6, `=E${r + 1}*F${r + 1}`);
    });
    if (o.styled !== false) for (let c = 0; c < 8; c++) m.setStyle(0, c, { b: true, fill: '#C6E8D3', align: 'center' });
    if (o.money !== false) for (let r = 1; r <= 20; r++) { m.setStyle(r, 5, { fmt: 'currency', dec: 0 }); m.setStyle(r, 6, { fmt: 'currency', dec: 0 }); }
    return m;
  }
  const totalOf = row => row[4] * row[5];
  window.DATA = { HEAD, ROWS, NAMES, build, totalOf };
})();
