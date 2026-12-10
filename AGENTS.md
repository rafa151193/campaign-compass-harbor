# Project architecture

- Keep the Adega frontend isolated in `src/components/adega` and `src/lib/adega`, with scoped styling; the pre-existing application must remain unaffected.
- The Adega frontend communicates directly with the external Express API through one typed client; preserve the original JSON fields, HTTP verbs, JWT header, and server-controlled business rules.
- Preview data is explicitly labelled and never sent to the external API; missing configuration must never silently fall back to the site's own origin.
- Use TanStack file routes for Adega screens and keep metadata on each leaf route; shared state and shell are provided by the Adega layout component.
