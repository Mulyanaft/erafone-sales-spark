<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Architecture rules

- UI reads data only through `src/lib/data/repository.ts` (via `queries.ts` queryOptions); sample data lives in `src/lib/sample-data`. Why: the backend can replace the sample repository without touching pages.
- Every domain record carries `storeId` (or `storeIds`) and the active store comes from `getActiveStoreId()`. Why: pilot is one store but the app must scale to many.
- Permissions are defined once in `src/lib/auth/roles.ts` (`can(role, permission)`); UI gates use `RequirePermission`. Why: one source of truth that the future server-side checks mirror; UI gating is never the security boundary.
- The demo session (`src/lib/auth/session.tsx`) is a role previewer, not authentication. Why: real login is deferred until the backend is approved.
- Copilot replies come from `src/lib/copilot/demo-engine.ts` in the browser; a real AI model must be called server-side only. Why: no AI keys in frontend code.
- Sales pages wrap themselves in `SalesShell`; admin pages are children of `src/routes/admin.tsx` (`AdminShell`). Why: `/` must stay `src/routes/index.tsx`.
