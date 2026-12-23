import { TablaMetodoGeneral } from "../common/TablaMetodoGeneral";

export function TablaJacobi({ filas }) {
  const variables = filas[0] ? filas[0].x.map((_, i) => `x${i + 1}`) : [];
  return <TablaMetodoGeneral filas={filas} columnas={["k", ...variables, "error", "convergencia"]} />;
}
