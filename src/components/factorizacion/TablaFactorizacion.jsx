import { TablaMetodoGeneral } from "../common/TablaMetodoGeneral";

export function TablaFactorizacion({ filas }) {
  return <TablaMetodoGeneral filas={filas} columnas={["paso", "resultado"]} />;
}

export function ResultadoFactorizacion({ resultado, metodo }) {
  const matrices = metodo === "cholesky"
    ? [{ titulo: "L", datos: resultado.factorL }, { titulo: "Lᵀ", datos: resultado.factorU }]
    : [{ titulo: "L", datos: resultado.factorL }, { titulo: "U", datos: resultado.factorU }];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h3 className="font-bold text-slate-900">Descomposición y sustituciones</h3>
      <div className="mt-4 grid gap-5 md:grid-cols-2">
        {matrices.map(({ titulo, datos }) => (
          <div key={titulo}>
            <h4 className="mb-2 text-sm font-semibold text-slate-700">Matriz {titulo}</h4>
            <div className="overflow-x-auto rounded-xl bg-slate-50 p-3">
              <table className="w-full text-right text-sm">
                <tbody>
                  {datos.map((fila, i) => (
                    <tr key={i}>
                      {fila.map((valor, j) => (
                        <td key={j} className="px-3 py-2">{Number(valor.toFixed(10))}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
        <div>
          <h4 className="mb-2 text-sm font-semibold text-slate-700">Vector Y (L·Y = b)</h4>
          <p className="rounded-xl bg-slate-50 p-3 text-sm">{resultado.vectorY.map((valor) => Number(valor.toFixed(10))).join("; ")}</p>
        </div>
        <div>
          <h4 className="mb-2 text-sm font-semibold text-slate-700">Vector solución X</h4>
          <p className="rounded-xl bg-slate-50 p-3 text-sm">{resultado.raiz.map((valor) => Number(valor.toFixed(10))).join("; ")}</p>
        </div>
      </div>
    </section>
  );
}
