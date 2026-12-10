import { createFileRoute } from "@tanstack/react-router";
import { AdegaShell } from "@/components/adega/AdegaShell";
import { Catalog } from "@/components/adega/Catalog";
import { adegaHead } from "@/lib/adega/metadata";
export const Route = createFileRoute("/adega/prateleira")({
  component: Page,
  head: () => adegaHead("Prateleira", "Encontre os rótulos favoritos da sua adega."),
});
function Page() {
  return (
    <AdegaShell>
      <Catalog zone="Prateleira" />
    </AdegaShell>
  );
}
