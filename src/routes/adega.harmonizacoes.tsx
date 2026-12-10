import { createFileRoute } from "@tanstack/react-router";
import { AdegaShell } from "@/components/adega/AdegaShell";
import { Catalog } from "@/components/adega/Catalog";
import { adegaHead } from "@/lib/adega/metadata";
export const Route = createFileRoute("/adega/harmonizacoes")({
  component: Page,
  head: () => adegaHead("Harmonizações", "Encontre comidas e drinks que combinam com sua coleção."),
});
function Page() {
  return (
    <AdegaShell>
      <Catalog harmonizacoes />
    </AdegaShell>
  );
}
