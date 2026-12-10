import { createFileRoute } from "@tanstack/react-router";
import { AdegaShell } from "@/components/adega/AdegaShell";
import { AuthScreen } from "@/components/adega/AuthScreen";
import { adegaHead } from "@/lib/adega/metadata";
export const Route = createFileRoute("/adega/entrar")({
  component: Page,
  head: () => adegaHead("Entrar", "Entre ou crie sua conta na Adega."),
});
function Page() {
  return (
    <AdegaShell>
      <AuthScreen />
    </AdegaShell>
  );
}
