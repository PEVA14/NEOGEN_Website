import { Suspense } from "react";

import { breve } from "@/components/investigacion-lab/datos";
import { Producto } from "@/components/investigacion-lab/producto/Producto";

export const metadata = { title: "Del producto a Investigación" };

export default function ProductoLab() {
  return <Suspense><Producto resumen={breve("reta").resumen} /></Suspense>;
}
