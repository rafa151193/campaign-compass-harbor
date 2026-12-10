import { createFileRoute } from "@tanstack/react-router";
import { AdegaShell } from "@/components/adega/AdegaShell";
import { ProfileScreen } from "@/components/adega/ProfileScreen";
import { adegaHead } from "@/lib/adega/metadata";
export const Route = createFileRoute("/adega/perfil")({
  component: Page,
  head: () =>
    adegaHead("Meu perfil", "Suas preferências e contribuições como degustador na Adega."),
});
function Page() {
  return (
    <AdegaShell>
      <ProfileScreen />
    </AdegaShell>
  );
}
