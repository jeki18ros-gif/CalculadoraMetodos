function parsearMatriz(value) {
  const filas = String(value ?? "")
    .split(/[;\n]+/)
    .map((fila) => fila.trim())
    .filter(Boolean);

  if (!filas.length) return [];

  return filas.map((fila) =>
    fila.includes(",")
      ? fila.split(",").map((valor) => valor.trim())
      : fila.split(/\s+/).map((valor) => valor.trim())
  );
}

function serializarMatriz(matriz) {
  return matriz.map((fila) => fila.join(", ")).join("; ");
}

export function MatrixInput({ value, onChange, label = "Matriz A" }) {
  const matriz = parsearMatriz(value);
  const dimension = matriz.length
    ? Math.max(matriz.length, ...matriz.map((fila) => fila.length))
    : 3;
  const celdas = Array.from({ length: dimension }, (_, i) =>
    Array.from({ length: dimension }, (_, j) => matriz[i]?.[j] ?? "")
  );

  const actualizarMatriz = (nuevaMatriz) => {
    onChange({ target: { value: serializarMatriz(nuevaMatriz) } });
  };

  const cambiarDimension = (nuevaDimension) => {
    const nuevaMatriz = Array.from({ length: nuevaDimension }, (_, i) =>
      Array.from({ length: nuevaDimension }, (_, j) => celdas[i]?.[j] ?? "")
    );
    actualizarMatriz(nuevaMatriz);
  };

  const cambiarCelda = (fila, columna, valor) => {
    const nuevaMatriz = celdas.map((valores, i) =>
      valores.map((celda, j) => (i === fila && j === columna ? valor : celda))
    );
    actualizarMatriz(nuevaMatriz);
  };

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
        <label className="block text-sm font-semibold">{label}</label>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => cambiarDimension(dimension - 1)}
            disabled={dimension <= 1}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 text-lg font-semibold text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Quitar una fila y una columna"
          >
            −
          </button>
          <span className="min-w-12 text-center text-xs font-medium text-slate-500">
            {dimension} × {dimension}
          </span>
          <button
            type="button"
            onClick={() => cambiarDimension(dimension + 1)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 text-lg font-semibold text-slate-600 transition hover:bg-slate-100"
            aria-label="Agregar una fila y una columna"
          >
            +
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-3">
        <div
          className="mx-auto grid min-w-max gap-2"
          style={{ gridTemplateColumns: `repeat(${dimension}, minmax(4.5rem, 1fr))` }}
        >
          {celdas.map((fila, i) =>
            fila.map((valor, j) => (
              <input
                key={`${i}-${j}`}
                type="text"
                inputMode="decimal"
                value={valor}
                onChange={(evento) => cambiarCelda(i, j, evento.target.value)}
                aria-label={`${label}, fila ${i + 1}, columna ${j + 1}`}
                className="h-11 w-full rounded-lg border border-slate-300 bg-white px-2 text-center text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            ))
          )}
        </div>
      </div>
      <p className="mt-2 text-xs text-slate-500">Ingresa los coeficientes en las celdas. Usa + o − para cambiar el tamaño.</p>
    </div>
  );
}
