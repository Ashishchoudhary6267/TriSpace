# Putting TriSpace online

One Render service runs the API and serves the website. MongoDB Atlas holds the
data and Cloudinary holds the photos.

## 1. MongoDB Atlas

1. Under **Database Access**, change the database user's password. An old one is
   in this repository's history.
2. Under **Network Access**, allow Render to connect. Either add the outbound IP
   ranges shown in your Render service's **Connect** menu, or allow
   `0.0.0.0/0` (any address) and rely on a long random password.
3. Under **Connect > Drivers**, copy the connection string. Put your password in
   it, and the database name (the one in your local `MONGO_URI`) before the `?`.

## 2. Cloudinary

Create a free account and copy the **API environment variable** from the
dashboard. It looks like `cloudinary://API_KEY:API_SECRET@CLOUD_NAME`.

## 3. Render

1. Push this project to GitHub.
2. In Render, choose **New > Blueprint** and pick the repository. Render reads
   `render.yaml`.
3. Paste `MONGO_URI` and `CLOUDINARY_URL` when asked. Render creates
   `JWT_SECRET` itself.

Never put these values in a file that is committed.

## 4. Check the live site

- `/api/health` shows `{"ok":true}`.
- `/api/ip` shows your own IP address (search "what is my IP" to compare). If it
  doesn't, raise `TRUST_PROXY` by 1 in Render and try again. While it is wrong,
  one person's failed logins can lock out everybody.
- Post a listing with a photo, approve it, and restart the service. The photo
  should still be there.
- Send a property link to yourself on WhatsApp. It should show the photo and
  rent.

## Good to know

- Render's free plan sleeps after 15 minutes without visitors, and the next
  visit takes about a minute to load. A paid plan stays awake.
- Listings posted from your computer before Cloudinary was set up have photos
  only on that computer. Edit those listings and upload the photos again.
