# Shop Mini

A practice project built to explore **deep front-end engineering concepts** in a single, cohesive application — from debounced search and race-condition handling to ISR, virtualization, idempotency, and full RTL support.

> The goal was not to build another e-commerce demo, but to **practice the patterns that appear repeatedly in front-end interviews** — and to feel the trade-offs firsthand instead of memorizing definitions.

---

## 🛠 Tech Stack

| Layer | Technology | Why |
|---|---|---|
| Framework | **Next.js 15** (App Router) | SSR / ISR / Server Components in practice; matches the requirements of target companies |
| Language | **TypeScript** | Type safety at every boundary |
| Async State | **TanStack Query (React Query)** | Cache, deduplication, and automatic request cancellation |
| Global State | **Zustand** + `persist` | Lightweight cart state with localStorage persistence |
| Validation | **Zod** | Runtime validation of network data and form inputs |
| Styling | **Tailwind CSS** | Utility-first, with logical properties for RTL |
| Virtualization | **@tanstack/react-virtual** | Rendering 2,000+ rows without a performance hit |

---

## 📦 Libraries Used

- `next` — App Router, Route Handlers, Server Components, ISR
- `react` / `react-dom`
- `typescript`
- `@tanstack/react-query` — data fetching, caching, request cancellation
- `@tanstack/react-query-devtools` — query inspection in development
- `@tanstack/react-virtual` — virtualized lists
- `zustand` — global state management
- `zod` — schema validation
- `tailwindcss` — styling

---

## 🎯 Concepts & Techniques Implemented

### 1. Debounced Search with Cleanup
- **File:** `app/products/ProductList.tsx`
- **Technique:** `useEffect` + `setTimeout` with a `clearTimeout` cleanup
- **Problem solved:** Typing fast does not trigger one request per keystroke, and stale timers never fire later.

### 2. Race-Condition Handling
- **Files:** `app/products/ProductList.tsx`, `lib/api/products.ts`
- **Technique:** `AbortController` + React Query `signal`
- **Problem solved:** When the user changes the query quickly, the previous in-flight request is aborted and late responses never overwrite the UI.

### 3. Server vs. Client Components
- **Server:** `app/products/[id]/page.tsx` — SEO-friendly, no JS shipped to the browser
- **Client:** `app/products/ProductList.tsx` — interactive search and filtering
- **Lesson:** Each component gets the rendering strategy its use case deserves.

### 4. Static Generation + ISR
- **File:** `app/products/[id]/page.tsx`
- **Technique:** `generateStaticParams` for SSG at build time + `revalidate: 60` for periodic regeneration
- **Problem solved:** Fast, SEO-optimized pages that stay reasonably fresh.

### 5. Route Handlers
- **Files:** `app/api/products/route.ts`, `app/api/orders/route.ts`
- **Technique:** `export const dynamic = "force-dynamic"` + `NextResponse.json`
- **Note:** Started with MSW for mocking, then moved to real Route Handlers for tighter integration with Next.js.

### 6. Zod Validation at the Boundary
- **Files:** `lib/schemas/product.ts`, `lib/schemas/order.ts`, `lib/api/products.ts`
- **Technique:** `z.infer` to derive types from schemas; `schema.parse()` on every network response
- **Problem solved:** Network data is untrusted; a single boundary check prevents crashes deep in the render tree.

### 7. Cart with Persistence
- **File:** `lib/store/cart.ts`
- **Technique:** Zustand + `persist` middleware
- **Problem solved:** Cart survives a page refresh without manual storage code.

### 8. Derived State (Not Stored State)
- **Files:** `lib/store/cart.ts`, `app/admin/products/[id]/edit/EditProductForm.tsx`
- **Techniques:**
  - `useCartCount` and `useCartTotal` computed from `items`
  - `isDirty` computed with `useMemo` from current vs. initial values
- **Lesson:** If a value can be computed, it should not be its own state. Reverting to the initial value automatically disables the save button — no manual bookkeeping.

### 9. Modal Cleanup
- **File:** `components/CartDrawer.tsx`
- **Technique:** `useEffect` with cleanup restoring `body.style.overflow` and removing the `keydown` listener
- **Problem solved:** Without cleanup, body scroll would lock permanently after a few opens, and `Escape` would fire multiple times.

### 10. Stable `onClose` with `useCallback`
- **File:** `components/CartButton.tsx`
- **Technique:** `useCallback(() => setOpen(false), [])`
- **Problem solved:** Prevents the drawer's `useEffect` from re-running on every parent render.

### 11. Idempotency (Double-Click Protection)
- **Files:** `app/checkout/CheckoutForm.tsx`, `app/api/orders/route.ts`
- **Technique:** Client-side `submitting` guard + server-side `idempotencyKey` stored in a `Map`
- **Verified with:** `curl` sending the same payload twice returns the same `orderId` with `duplicate: true`
- **Lesson:** Client-side guards alone are insufficient; the server must also enforce idempotency.

### 12. State Persistence in Checkout
- **File:** `app/checkout/CheckoutForm.tsx`
- **Technique:** Lazy `useState` initializer reading from `sessionStorage`, synced back with `useEffect`
- **Guard:** `typeof window === "undefined"` prevents SSR crashes.

### 13. Virtualization for 2,000 Rows
- **File:** `app/admin/orders/OrdersTable.tsx`
- **Technique:** `useVirtualizer` with `estimateSize`, `overscan`, and `position: absolute` + `translateY`
- **Result:** Only ~25 rows exist in the DOM at any given time; scrolling remains smooth with 2,000 records.

### 14. `React.memo` for Row Isolation
- **Files:** `app/admin/orders/OrdersTable.tsx`, `app/admin/products/[id]/edit/Preview.tsx`
- **Technique:** `memo` on leaf components with primitive props
- **Lesson:** `memo` only helps when props are stable. Combined with virtualization, it prevents unnecessary re-renders while keeping the DOM small.

### 15. Full RTL Support
- **File:** `app/layout.tsx` (`dir="rtl"`)
- **Throughout:** Logical properties (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`) instead of `left-`/`right-`
- **Lesson:** With logical properties, switching direction requires zero style changes.

---

## 📁 Project Structure
app/
├── api/
│ ├── products/route.ts # GET /api/products?q=
│ └── orders/route.ts # GET /api/orders, POST /api/orders
├── products/
│ ├── page.tsx # Server wrapper
│ ├── ProductList.tsx # Client — debounced search
│ └── [id]/page.tsx # Server — SSG + ISR
├── checkout/
│ ├── page.tsx
│ └── CheckoutForm.tsx # Multi-step + idempotency
├── admin/
│ ├── orders/
│ │ ├── page.tsx
│ │ └── OrdersTable.tsx # Virtualized table
│ └── products/[id]/edit/
│ ├── page.tsx
│ ├── EditProductForm.tsx # Derived state
│ └── Preview.tsx # memo
└── layout.tsx # dir="rtl" + Providers

components/
├── providers.tsx # QueryClientProvider
├── CartButton.tsx # useCallback onClose
└── CartDrawer.tsx # Cleanup

lib/
├── schemas/ # Zod (single source of truth)
│ ├── product.ts
│ └── order.ts
├── mocks/ # In-memory data
│ ├── db.ts
│ └── orders-db.ts
├── api/
│ └── products.ts # Fetcher with AbortSignal
└── store/
└── cart.ts # Zustand + persist



---

## 🧪 Manual Tests

| What | Where | Expected |
|---|---|---|
| Debounce | `/products` — type fast | 1–2 requests in Network tab |
| Race condition | `/products` — change query quickly | Latest result always wins |
| Idempotency | `/checkout` — double-click submit | Only one order created |
| Persistence | `/checkout` — refresh mid-form | Fields are restored |
| Virtualization | `/admin/orders` | ~25 `<div>` rows in DevTools |
| Derived state | `/admin/products/1/edit` | Reverting to original disables Save |
| `memo` | `/admin/products/1/edit` — type in Stock | `Preview` does not re-render |

---

## 🚫 Deliberate Trade-offs

- **No automated tests** — With a 5-day window, I prioritized shipping a complete feature set. With more time, I would add Vitest tests for debounce and idempotency first.
- **No authentication** — Out of scope; the focus was on state, async, and rendering patterns.
- **No real-time updates** — WebSockets were intentionally skipped to keep scope tight.
- **Simple UI** — Tailwind utilities only; no custom design system.

These omissions are conscious, not oversights. Every project involves trade-offs — the point is choosing them intentionally.

---

## 🚀 Running Locally

```bash
npm install
npm run dev
