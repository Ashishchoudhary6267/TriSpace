# How TriSpace is hosted

| Part | Where | Folder |
| --- | --- | --- |
| Website | Vercel, https://tri-space-silk.vercel.app | `frontend` |
| API | Render, https://trispace-backend.onrender.com | `backend` |
| Data | MongoDB Atlas, `Clustert1` | |
| Photos | Cloudinary | |

## Settings

Render > trispace-backend > Environment:

| Name | Value |
| --- | --- |
| `MONGO_URI` | The Atlas connection string, with `/trispace` before the `?` |
| `JWT_SECRET` | A random value of at least 32 characters. Changing it logs everyone out |
| `CLOUDINARY_URL` | The API environment variable from the Cloudinary dashboard |
| `TRUST_PROXY` | Only if `/api/ip` shows the wrong address (see below) |
| `SITE_URL` | Only if the website moves to another address |

Without `CLOUDINARY_URL`, Render deletes uploaded photos on every restart.

Vercel needs no settings. If `VITE_API_URL` is set there, it must be
`https://trispace-backend.onrender.com/api`.

If the API moves, change its address in `frontend/vercel.json` and
`frontend/src/api/client.js`.

Never put passwords or keys in a file that is committed.

## After each deploy, check

- https://trispace-backend.onrender.com/api/health shows `{"ok":true}`.
- https://trispace-backend.onrender.com/api/ip shows your own IP address (search
  "what is my IP" to compare). If it doesn't, set `TRUST_PROXY` to 2, then 3,
  until it does. While it is wrong, one person's failed logins can lock out
  everybody.
- https://tri-space-silk.vercel.app/properties opens directly.
- A property link sent on WhatsApp shows the photo and rent.

## Good to know

- Render's free plan sleeps after 15 minutes without visitors. The next visit
  takes up to a minute, and a WhatsApp preview may be missing meanwhile.
- Atlas pauses a free cluster that isn't used for a long time. The site then
  stops working until you press Resume in Atlas.
