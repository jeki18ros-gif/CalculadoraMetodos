import { MatrixInput } from "../common/MatrixInput";

export function FormularioGaussSeidel({ formulario, actualizarCampo }) {
  return (
    <div className="space-y-5">
      <MatrixInput value={formulario.matrizA} onChange={actualizarCampo("matrizA")} />
      <div>
        <label className="mb-2 block text-sm font-semibold">Vector b</label>
        <textarea
          value={formulario.vectorB}
          onChange={actualizarCampo("vectorB")}
          rows={3}
          className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
          placeholder="Ejemplo: 2; 5; 7"
        />
      </div>
      <div>
        <label className="mb-2 block text-sm font-semibold">x0</label>
        <textarea
          value={formulario.x0}
          onChange={actualizarCampo("x0")}
          rows={2}
          className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
          placeholder="Ejemplo: 0; 0; 0"
        />
      </div>
    </div>
  );
}
