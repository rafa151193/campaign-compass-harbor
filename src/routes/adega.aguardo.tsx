import { createFileRoute } from "@tanstack/react-router";
import { AdegaShell } from "@/components/adega/AdegaShell";
import { Catalog } from "@/components/adega/Catalog";
import { adegaHead } from "@/lib/adega/metadata";
export const Route = createFileRoute("/adega/aguardo")({
  component: Page,
  head: () => adegaHead("Aguardo", "Organize os próximos rótulos da sua lista de descobertas."),
});
function Page() {
  return (
    <AdegaShell>
      <Catalog zone="Aguardo" />
    </AdegaShell>
  );
}
