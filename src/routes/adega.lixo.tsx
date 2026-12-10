import { createFileRoute } from "@tanstack/react-router";
import { AdegaShell } from "@/components/adega/AdegaShell";
import { Catalog } from "@/components/adega/Catalog";
import { adegaHead } from "@/lib/adega/metadata";
export const Route = createFileRoute("/adega/lixo")({
  component: Page,
  head: () => adegaHead("Lixo", "Consulte os rótulos retirados da sua coleção."),
});
function Page() {
  return (
    <AdegaShell>
      <Catalog zone="Lixo" />
    </AdegaShell>
  );
}
