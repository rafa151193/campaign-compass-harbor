import { createFileRoute } from "@tanstack/react-router";
import { AdegaShell } from "@/components/adega/AdegaShell";
import { Catalog } from "@/components/adega/Catalog";
import { adegaHead } from "@/lib/adega/metadata";
export const Route = createFileRoute("/")({
  component: AdegaCatalog,
  head: () =>
    adegaHead(
      "Minha adega",
      "Explore sua coleção de bebidas, avaliações e harmonizações na Adega.",
    ),
});
function AdegaCatalog() {
  return (
    <AdegaShell>
      <Catalog />
    </AdegaShell>
  );
}
