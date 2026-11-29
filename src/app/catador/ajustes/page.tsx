import type { Metadata } from "next";
import { Ajustes } from "@/components/catador/ajustes";

export const metadata: Metadata = { title: "Ajustes do catador" };

export default function Page() {
  return <Ajustes />;
}
