# Put NagarSeva on the internet (free)

Free server from **Oracle Cloud** + free name from **DuckDNS** + free HTTPS certificate (Caddy, automatic).
Result: `https://<your-name>.duckdns.org` for the website, and the phone app works on any network.

You do parts A and B once in a browser (about 15 minutes). Part C is one command on your computer.

## A. Oracle Cloud server

1. Sign up at https://signup.cloud.oracle.com (free tier). It asks for a card **only to check you are a real
   person**; the "Always Free" resources below cost nothing. Pick a **home region** close to your users
   (for India: Mumbai or Hyderabad). The home region cannot be changed later.
2. Menu ☰ → **Compute → Instances → Create instance**.
   - **Name:** `nagarseva`
   - **Image and shape → Edit:**
     - Image: **Canonical Ubuntu 24.04** (or 22.04)
     - Shape: **Ampere → VM.Standard.A1.Flex**, **2 OCPUs, 12 GB memory** (free up to 4 OCPUs / 24 GB)
   - **Networking:** keep the defaults (new virtual cloud network, public subnet, **assign a public IPv4 address**).
   - **Add SSH keys:** choose **Generate a key pair for me** → **Save private key**. Keep that file safe
     (e.g. move it to `~/.ssh/nagarseva.key`). Without it nobody can log in to the server.
   - Boot volume: default (about 47 GB, free up to 200 GB).
   - Press **Create**. When it shows **Running**, copy the **Public IP address**.

   > "Out of capacity for shape VM.Standard.A1.Flex": the free ARM machines are busy in that area. Try another
   > **availability domain** (in the same screen), or try again in a few hours.

3. Open the web ports: on the instance page click the **subnet** link → **Security Lists** → *Default Security
   List* → **Add Ingress Rules**:
   - Source CIDR `0.0.0.0/0`, IP protocol **TCP**, destination port range **80,443** → **Add**.

   (Port 22 for SSH is already open. The database, MinIO and the app port are never opened.)

## B. DuckDNS name (instead of buying a domain)

1. Go to https://www.duckdns.org and sign in (Google or GitHub).
2. Type a name, e.g. `nagarseva` (gives `nagarseva.duckdns.org`), press **add domain**.
3. Copy the **token** shown at the top of the page.

## C. Deploy (on this computer)

```bash
./deploy/deploy.sh --setup <public-ip> ~/.ssh/nagarseva.key <duckdns-name> <duckdns-token>
```

It points the name to the server, installs Docker on it, opens the server's own firewall, sends the code and your
settings (with **new passwords** for the server), starts everything and waits until `https://...` answers. It
prints the links and the staff password at the end. The first run takes about 10 minutes.

The server's settings are saved in `deploy/.env.server` (git-ignored). Change something there (or the code), then
run `./deploy/deploy.sh` again. Data (complaints, photos) is kept.

| Command | What it does |
|---|---|
| `./deploy/deploy.sh` | Send the current code and settings, rebuild, restart |
| `./deploy/deploy.sh --status` | Is it running? |
| `./deploy/deploy.sh --logs` | Follow the app logs |
| `./deploy/deploy.sh --backup` | Download the database and photos into `backups/` |
| `./deploy/deploy.sh --ssh` | Open a shell on the server |

## D. After the first deploy

1. **Google sign-in on the website:** Google Cloud Console → *Google Auth Platform* → **Clients** → the web client
   → **Authorized JavaScript origins** → add `https://<your-name>.duckdns.org` → Save (can take a few minutes).
   The Android app needs no change in Google: its sign-in is tied to the app's signing key, not to the address.
2. **Phone app** for the new address:
   ```bash
   ./start_project.sh --apk-for https://<your-name>.duckdns.org
   ```
   → `releases/NagarSeva.apk`. Phones that already have the app can instead set *Settings → Server address*.
3. **Let everyone sign in** (now only *Test users* can): add a home page and a privacy policy URL under
   *Branding*, then **Audience → Publish app**.
4. **Push notifications** (optional): put `firebase-service-account.json` in `secrets/`, set `PUSH_ENABLED=true`
   and `FCM_PROJECT_ID=nagarseva-5952b` in `deploy/.env.server`, run `./deploy/deploy.sh`.

## Good to know

- **Backups are your job.** Run `./deploy/deploy.sh --backup` regularly (e.g. weekly).
- Oracle may reclaim Always Free instances that sit almost idle for 7 days. Upgrading the account to
  *Pay As You Go* (still free for these resources) prevents that.
- The public IP stays the same while the instance exists. If it ever changes, run `./deploy/deploy.sh` again; it
  updates DuckDNS.
- Demo staff accounts are created on the server too, with the new password from `deploy/.env.server`. Before real
  use, give each person their own account (`scripts/create_staff.py`) and set `SEED_DEMO_STAFF=false`.
