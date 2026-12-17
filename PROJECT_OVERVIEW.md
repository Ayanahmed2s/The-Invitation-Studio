# The Invitation Studio - Project Overview

## Project summary

The Invitation Studio is a full-stack digital wedding invitation catalogue. Customers can browse published invitation designs, filter and search the collection, preview website/PDF/video invitations, view descriptions in English, Telugu, or Urdu, compare INR and USD pricing, and begin an order through WhatsApp. An authenticated admin workspace manages the catalogue, prices, comments, categories, settings, and enquiries.

## Tech stack

### Frontend

- React 19
- React Router DOM 7
- Vite 8
- Plain CSS
- Browser `fetch` API
- React state and hooks

### Backend

- Node.js
- Express 5
- Supabase JavaScript client and PostgreSQL database
- Cloudinary for signed uploads
- JSON Web Tokens for admin authentication
- Helmet and `express-rate-limit`
- `dotenv` for environment configuration

### External integrations

- Supabase: items, comments, categories, settings, and enquiries
- Cloudinary: images, videos, PDFs, and thumbnails
- WhatsApp: order handoff
- Google Drive and YouTube: embeddable invitation sources
- Vercel: frontend deployment and API proxy configuration

## Repository structure

```text
Client/
  src/
    App.jsx                 Route and admin-session shell
    main.jsx                React entry point
    lib/api.js              Frontend API client
    lib/format.js           Currency, pricing, Cloudinary, and WhatsApp helpers
    lib/devices.js          Responsive preview device definitions
    components/             Shared preview and upload components
    pages/
      intro.jsx             Public invitation catalogue
      Detail.jsx            Public design detail and order page
      admin/Admin.jsx       Admin inventory and filters
      admin/ItemForm.jsx    Create/edit form and comment management
      admin/tryform.jsx     Experimental form currently on the root route
  vercel.json               API rewrite and SPA fallback

Server/
  index.js                  Express application setup
  public.js                 Public API routes
  admin.js                  Protected admin API routes
  auth.js                   Passcode login and JWT verification
  supabase.js               Server-only Supabase client
  cloudinary.js             Server-only Cloudinary configuration
```

## Frontend architecture

The frontend is a single-page application (SPA). `main.jsx` mounts React and wraps the app in `BrowserRouter`. `App.jsx` defines the routes.

Main routes:

- `/` - currently renders `TryForm`
- `/gallery` - public catalogue
- `/d/:slug` - invitation detail page
- `/login` - admin login
- `/studio-k7q2` - protected admin inventory
- `/studio-k7q2/items/:item_id` - create or edit an invitation

### Public catalogue

`Intro.jsx` loads live items from `GET /api/items`, then performs category, format, and title search filtering in the browser. It displays cards for website, PDF, and video invitations and links each card to `/d/:slug`.

### Detail page

`Detail.jsx` loads one item by slug and related public settings/comments. It provides:

- Website previews in selectable desktop/mobile device frames
- Video playback
- PDF and other iframe embedding
- INR/USD currency switching and discount calculation
- English, Telugu, and Urdu descriptions
- Public comments
- WhatsApp order links
- Enquiry logging before opening WhatsApp

`DeviceFrame.jsx` uses `ResizeObserver` to scale a fixed-size device preview while preserving the invitation's original layout. `format.js` contains helper logic for currency formatting, Cloudinary URL transformations, discount percentages, iframe URL conversion, and WhatsApp links.

### Admin frontend

The admin inventory loads all items, calculates summary statistics, and supports search, status/category/type filters, sorting, editing, and deletion.

`ItemForm.jsx` handles:

- Create and update operations
- Slug generation
- Draft/live status
- Featured ordering
- Pricing in INR and USD
- Displayed likes and buyer counts
- English, Telugu, and Urdu descriptions
- Source and thumbnail uploads
- Website embed validation
- Comment creation, visibility toggles, and deletion

`api.js` is a small API abstraction. It automatically attaches the admin JWT stored in `sessionStorage` for protected requests and normalizes API errors for UI display.

## Backend architecture

The server exposes a REST-style Express API and also serves the built React application in production.

### Public API

- `GET /api/items` - live catalogue items
- `GET /api/items/:slug` - item detail and visible comments
- `GET /api/settings` - public settings such as the WhatsApp number
- `POST /api/enquiry` - records an order enquiry

Public list results are limited to items with `status = live`. Public item responses include only visible comments.

### Admin authentication

The admin passcode is read from `ADMIN_PASSCODE`. A successful login creates a five-day JWT containing `{ admin: true }`. The frontend sends this token as `Authorization: Bearer <token>`.

The login endpoint has a five-minute/15-attempt login rate limit. Protected routes run `requireAdmin` before the admin router is mounted.

JWT verification and passcode comparison happen on the server; the passcode is never sent to React after login. JWTs are stored in browser `sessionStorage`, not `localStorage`.

### Protected API

The `/api/admin/*` routes manage:

- Items
- Comments
- Enquiries and CRM status
- Settings
- Categories
- Embed checks
- Signed Cloudinary uploads
- Cloudinary cleanup after item deletion

The server uses an allowlist (`pick`) for item and comment fields, preventing clients from directly supplying arbitrary columns such as IDs or timestamps.

### Data model

The Supabase schema is accessed through these main tables:

- `items`
- `comments`
- `categories`
- `settings`
- `enquiries`

Important item concepts include slug, format type, status, category, source/thumbnail URLs and public IDs, prices and discounts, likes/buyers, sort order, featured status, and multilingual descriptions.

## Media uploads

The browser requests an upload signature from the server. Cloudinary validates the signed upload and receives the file directly. The returned `secure_url`, `public_id`, and resource type are saved with the item. Because Cloudinary deletion is destructive and may fail asynchronously, item deletion starts cleanup but does not make it part of a database transaction.

## Deployment model

The client is a Vite app deployed on Vercel. `Client/vercel.json` rewrites `/api/*` requests to the separately deployed backend and rewrites all remaining paths to `index.html` for SPA routing.

The Express server can run independently on port 3001 or as a module. Its production static-serving block serves `../client/dist`.

## Interview preparation

### Give this 30-second explanation

"The Invitation Studio is a full-stack MERN-style React and Node.js application for a digital invitation catalogue. Customers can browse and filter live invitations, preview websites on simulated devices, view PDFs or videos, switch languages and currencies, and create a WhatsApp enquiry. Admin users authenticate with a passcode and JWT, then use a protected CMS to manage catalogue items, comments, categories, settings and enquiries. Supabase is the PostgreSQL-backed data store and Cloudinary handles media uploads."

### Things to explain confidently

- Why React hooks and derived state are used for catalogue filtering and loading states
- How React Router separates public and admin screens
- How a slug creates a shareable detail URL
- How the frontend and Express backend communicate through REST JSON APIs
- How the JWT is created, sent, verified, and rejected
- How Supabase queries enforce public visibility with `status = live`
- How visible comments are selected and filtered
- How Cloudinary signed uploads keep the API secret off the browser
- How `pick()` allowlists database fields and reduces mass-assignment risk
- Why pricing, currency formatting, and discounts are separated into helpers
- How `ResizeObserver` makes device previews responsive
- How the device preview iframe is isolated with a sandbox
- How enquiry rate limiting prevents rapid repeated submissions
- How `keepalive` is used for the non-blocking enquiry request

### Strong implementation details

- A separate public router prevents public users from reaching admin operations.
- Helmet adds baseline HTTP security headers.
- Login and enquiry endpoints use rate limiting.
- JSON request size is limited to 100 KB.
- Browser uploads are size-checked before Cloudinary upload.
- Admin deletion asks for confirmation in the UI.
- Loading, error, and empty states are handled on the main pages.
- Multilingual text and RTL Urdu are supported.

### Known limitations to improve

- The root `/` route currently displays `TryForm`, while the real catalogue is at `/gallery`; the intended public landing route should likely be changed to `Intro` or vice versa.
- The admin UI lacks complete comments and enquiry management sections even though backend routes support them.
- The project has no automated test suite; only placeholder npm test scripts exist on the server.
- No server-side role model exists: the JWT currently grants a single global admin role.
- `JWT_SECRET` and the passcode are single-project secrets; rotation and stronger session handling could be added.
- Supabase RLS is bypassed through the server's secret key, so all authorization must remain in server routes.
- Cloudinary upload signatures and deletion logic need more explicit server-side validation and error handling.
- Embed security is browser-dependent: some third-party sites block iframe framing or require sandbox/open-tab fallbacks.
- Product fields such as likes and buyers are stored and sent directly and may need server-side validation or derived analytics.
- The admin panel route is predictable, so security depends on authentication, not obscurity.
- The project currently has some placeholder/sample code and console/debug output that should be cleaned before production.

## Common interview questions and answers

**How does a customer find a design?**
The catalogue calls `GET /api/items` and filters the live records locally. Selecting a card navigates to `/d/:slug`, and the detail page calls `GET /api/items/:slug`.

**How do you secure the admin area?**
The frontend stores a JWT in `sessionStorage` and sends it in the Authorization header. Express verifies it before mounting the admin router. The server passcode and JWT secret remain in environment variables.

**How are media uploads secured?**
The React app cannot access the Cloudinary secret. It asks the server for a signed upload payload, then uploads directly to Cloudinary. The signed payload includes an API key, timestamp, folder, and signature.

**How does Supabase integrate with the app?**
The server creates one secret-key Supabase client and uses its query builder for public and admin CRUD operations. The Supabase secret key is never sent to the browser.

**How do you prevent public API clients from changing protected fields?**
Protected create/update routes use allowlist functions for columns. Public routes expose only selected fields and filter live items and visible comments.

**How do enquiries work?**
The detail page sends the item ID and currency to `POST /api/enquiry`, while simultaneously opening a generated WhatsApp URL. The server validates the item ID and currency before inserting the enquiry.

**How would you improve the project next?**
Fix the landing route, add automated API and component tests, introduce proper roles and session refresh/revocation, improve Supabase RLS policies, add pagination, add structured logging and monitoring, and add consistent server-side validation.
