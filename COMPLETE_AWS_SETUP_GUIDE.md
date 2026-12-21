# ÉLORA Couture — Complete Dynamic AWS EC2, S3 & GitHub Client Deployment Guide

This guide is attached directly inside your GitHub repository (`https://github.com/mohan05713/elora-couture`) so you can deploy, connect, demo, and hand over the complete **Dynamic ÉLORA Couture Web Application** on **Amazon EC2**, **Amazon S3**, and **AWS Lambda + DynamoDB**.

---

## 1. System Architecture Overview (How Everything Connects)

Your platform runs as a full dynamic full-stack system:

1. **Modern Frontend (`elora-platform/frontend/`)**
   - Built with **React 18 + TypeScript + Vite + Tailwind CSS**.
   - Features **Client Account Portal (`My Account`)** with detailed **Orders**, **Showroom Appointments**, **Booked Models & Casting**, **Bespoke Tailoring Measurements**, and **All Reference IDs (`ELR-2026-XXXX`)**.
   - Features **Executive Admin CMS (`admin` / `admin123`)** with live theme/content/catalog editing and multi-device synchronization.
2. **Dynamic Amazon EC2 Backend (`ec2-deploy/server.js`)**
   - Node.js HTTP REST API running under **PM2** (`elora-couture-api`) on port `5000`, reverse-proxied by **Nginx** at `/api/*`:
     - `GET /api/health` — Live server uptime & record counts (`orders`, `appointments`, `modelBookings`, `dresses`, `users`)
     - `GET /api/state` & `PUT /api/state` — Atomic persistence (`ec2-deploy/data/elora-state.json`) across all laptops, phones, and tablets
     - `GET /api/account?email=...` — Dynamic user account summary (profile, orders, appointments, booked models, references)
     - `POST /api/orders` — Create dress & Virtual Atelier orders (`ELR-2026-XXXX`)
     - `POST /api/appointments` — Create Indian showroom consultation bookings
     - `POST /api/model-bookings` — Create Runway Model bookings
     - `PATCH /api/bookings/:refNo` — Reschedule, update, or cancel bookings live
3. **Smart Auto-Routing (`cloudSync.ts`)**
   - When opened from your **Amazon EC2 URL** (`http://<EC2-IP>/`), the website automatically detects EC2 and reads/writes dynamically through `/api/state`.
   - When opened from an **AWS S3 Static Bucket URL**, it automatically syncs through your **AWS Lambda + DynamoDB** URL (or can be switched to an explicit EC2 API URL inside **Admin CMS → Tab 11: Cloud & EC2 Sync**).

---

## 2. Website Login Credentials & User Roles

| Role | Credentials | Permissions |
|---|---|---|
| **Executive Admin** | ID: `admin` <br/>Password: `admin123` | 100% edit control over Dresses (22), Accessories (10), Models (8), Designers (6), Showrooms, Lookbook Gallery, Bookings/Orders status, Theme Colors, Fonts, Animations, and EC2/Lambda Backend Settings. |
| **Registered Patron** | Email: `abinaya231207@gmail.com` <br/>Password: `Abinaya123` | Access **My Account** Portal (`Profile & Measurements`, itemized `Orders`, `Showroom Appointments` with Reschedule/Cancel, `Booked Models`, Reference Tracker), shop dresses/accessories, book salon consultations, book runway models, and style in Virtual Atelier. |
| **New Client Sign-Up** | Sign Up tab on login page | Creates a live account with an instant `ELR-2026-XXXX` Sanctuary Pass synced to the backend. |

---

## 3. Repository File Map

| Path | Description |
|---|---|
| `elora-platform/frontend/` | Modular React 18 + TypeScript + Vite + Tailwind CSS application |
| `elora-platform/frontend/src/App.tsx` | Main dynamic router, checkout, appointments, model booking & cloud sync |
| `elora-platform/frontend/src/components/UserAccountPortal.tsx` | Dynamic Client Account Portal (Overview, Orders, Appointments, Booked Models, Reference IDs) |
| `elora-platform/frontend/src/components/AdminCms.tsx` | 11-tab Executive Admin CMS including EC2/Lambda backend switch & booking manager |
| `elora-platform/frontend/src/services/cloudSync.ts` | Auto-routing sync layer between Amazon EC2 (`/api/*`) and AWS Lambda |
| `ec2-deploy/server.js` | Dynamic Node.js backend REST API (`/api/health`, `/api/state`, `/api/account`, `/api/orders`, `/api/appointments`, `/api/model-bookings`) |
| `ec2-deploy/nginx-elora.conf` | Nginx config serving `/var/www/elora-couture` on port `80` and proxying `/api/` to `127.0.0.1:5000` |
| `ec2-deploy/ecosystem.config.cjs` | PM2 daemon process configuration (`elora-couture-api`) |
| `ec2-deploy/setup-ec2.sh` | One-command fresh Ubuntu EC2 installer + React Vite builder |
| `ec2-deploy/deploy-react-ec2.sh` | One-command Git pull + rebuild + Nginx/PM2 zero-downtime redeploy |
| `.github/workflows/ci-build.yml` | GitHub Actions workflow verifying TypeScript (`tsc --noEmit`) & Vite build on every push |
| `aws-sync/lambda_function.py` | Python 3.12 AWS Lambda handler for S3 + DynamoDB mode |
| `index.html` | Standalone single-file legacy HTML archive |

---

## 4. Amazon EC2 Full Step-by-Step Deployment Guide (Production Website + Dynamic Backend)

### Step A — Launch Ubuntu Server on AWS EC2 Console
1. Sign in to **AWS Console** → search **EC2** → click **Launch instances**.
2. Configure instance settings:
   - **Name:** `elora-couture-server`
   - **Application and OS Images (AMI):** Choose **Ubuntu Server 24.04 LTS** *(64-bit x86, Free Tier eligible)*.
   - **Instance type:** `t2.micro` or `t3.small` *(if running `npm run build` directly on `t2.micro` with 1 GB RAM, Step C includes a 2 GB swap file so Vite builds fast without running out of memory)*.
   - **Key pair:** Click **Create new key pair** → Name `elora-key` → Format `.pem` → Save to your computer.
3. Under **Network settings (Firewall / Security Group)**, tick ALL THREE checkboxes:
   - ✅ **Allow SSH traffic from** (`My IP` or `Anywhere 0.0.0.0/0` for campus/internship Wi-Fi)
   - ✅ **Allow HTTP traffic from the internet** (Port `80`)
   - ✅ **Allow HTTPS traffic from the internet** (Port `443`)
4. Under **Configure storage**, set **Root volume** to `20 GiB` gp3 (recommended for Node modules + Nginx + database snapshots).
5. Click **Launch instance** → open **Instances**, wait until **Instance state = Running** (`2/2 checks passed`), and copy the **Public IPv4 address** (for example `13.239.XX.XX`).

---

### Step B — Connect to Your EC2 Server Terminal
You have two ways to open the Ubuntu terminal on EC2:

- **Option 1 (Easiest — Works Even When College/Office Wi-Fi Blocks Port 22):**
  1. In **AWS Console → EC2 → Instances**, select `elora-couture-server`.
  2. Click **Connect** → choose **EC2 Instance Connect** → click **Connect**.
  3. A Linux terminal opens directly inside your browser!

- **Option 2 (Windows PowerShell with `.pem` Key):**
  ```powershell
  cd $HOME\Downloads
  ssh -i .\elora-key.pem ubuntu@YOUR_EC2_PUBLIC_IP
  ```

---

### Step C — Clone GitHub Repo & Run Automated EC2 Setup
Inside your **EC2 Ubuntu terminal**, run these commands line by line:

```bash
# 1. Add 2 GB Swap (protects t2.micro / t3.micro during Vite build)
sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab

# 2. Install Git if needed and clone your repository
sudo apt-get update -y && sudo apt-get install -y git
git clone https://github.com/mohan05713/elora-couture.git ~/elora-couture

# 3. Clean CRLF endings & run the automated React + Nginx + PM2 installer
cd ~/elora-couture/ec2-deploy
sed -i 's/\r$//' setup-ec2.sh deploy-react-ec2.sh nginx-elora.conf
chmod +x setup-ec2.sh deploy-react-ec2.sh
./setup-ec2.sh
```

What `setup-ec2.sh` does automatically:
1. Installs **Nginx**, **Node.js 20 LTS**, and **PM2**.
2. Builds `elora-platform/frontend` (`npm install`, `npm run typecheck`, `npm run build`).
3. Copies the production bundle to `/var/www/elora-couture/`.
4. Starts `ec2-deploy/server.js` as persistent background service `elora-couture-api` via PM2 (and saves startup config on reboot).
5. Configures **Nginx** on port `80` with SPA routing (`try_files $uri $uri/ /index.html`) + `/api/` reverse proxy to `http://127.0.0.1:5000`.

---

### Step D — Verify Your Live Dynamic EC2 Website
Open any browser on your laptop, tablet, or phone (replace `YOUR_EC2_PUBLIC_IP`):

1. **Public & Member Website:** `http://YOUR_EC2_PUBLIC_IP/`
   - Sign in as Member (`abinaya231207@gmail.com` / `Abinaya123`) → click **My Account** to inspect pre-loaded and newly created **Orders**, **Showroom Appointments**, and **Booked Models**.
   - Book a new dress in **Couture Bag**, book a consultation in **Contact**, or book a model in **Models** → watch them appear immediately inside **My Account** and persist on EC2!
2. **Backend Health Check:** `http://YOUR_EC2_PUBLIC_IP/api/health`
   - Confirms `ok: true`, uptime, and live record counts (`orders`, `appointments`, `modelBookings`, `dresses`, `users`).
3. **Dynamic User Account Endpoint:** `http://YOUR_EC2_PUBLIC_IP/api/account?email=abinaya231207@gmail.com`
   - Returns JSON directly from EC2 persistent storage (`~/elora-couture/ec2-deploy/data/elora-state.json`).

---

### Step E — How to Pull Future GitHub Updates onto EC2 (1 Command)
Whenever you push changes from your laptop to `https://github.com/mohan05713/elora-couture`, connect to EC2 and run:

```bash
bash ~/elora-couture/ec2-deploy/deploy-react-ec2.sh
```

This pulls `main`, runs `npm run typecheck` + `npm run build`, publishes updated static assets to `/var/www/elora-couture`, and restarts `elora-couture-api` + Nginx cleanly.

---

## 5. Amazon S3 Hosting Guide (Static CDN / S3 Bucket + EC2 API or Lambda)

You can also host the built static frontend (`elora-platform/frontend/dist/`) on **Amazon S3** while still keeping the **EC2 Dynamic Backend** (or **AWS Lambda + DynamoDB**) connected!

### Option 1 — Build React App on Windows & Upload to S3 Bucket
1. On your Windows PC, build the React frontend:
   ```powershell
   cd C:\Users\mohan\.gemini\antigravity\scratch\elora-couture\elora-platform\frontend
   npm install
   npm run build
   ```
   This outputs clean production files inside `elora-platform\frontend\dist\` (`index.html` + `assets/`).
2. Open **AWS Console → S3 → Create bucket**:
   - **Bucket name:** e.g. `elora-couture-site-2026`
   - **Object Ownership:** Select **ACLs enabled** (*Bucket owner preferred*).
   - **Block Public Access:** Uncheck *"Block all public access"* and acknowledge.
   - Click **Create bucket**.
3. Open your bucket → click **Upload → Add files / Add folder** → upload **everything inside `dist/`** (`index.html` AND the `assets/` folder).
4. Select uploaded items → **Actions → Make public using ACL → Make public**.
5. Open `Properties → Static website hosting → Enable`:
   - **Index document:** `index.html`
   - **Error document:** `index.html` *(important for React SPA routes!)*
   - Click **Save changes** and copy the **Bucket website endpoint** (`http://your-bucket.s3-website.region.amazonaws.com`).
6. *(Connect S3 Frontend to Your EC2 Backend)*:
   - Log into your live S3 site as **Admin** (`admin` / `admin123`) → **11. Cloud / EC2 Sync**
   - Set **Backend Mode** = `Amazon EC2 Node.js Backend`
   - Set **EC2 Backend Base URL** = `http://YOUR_EC2_PUBLIC_IP/api` *(note: works over HTTP S3 endpoint; for HTTPS S3/CloudFront, enable HTTPS on EC2 first via Step 6 below)*.
   - Or keep **Backend Mode** = `AWS Lambda + DynamoDB` so S3 syncs directly with DynamoDB `EloraCoutureState`.

---

## 6. Custom Domain + Free HTTPS SSL Certificate on EC2 (Production Handover)

For final client delivery with HTTPS (`https://elora-atelier.in` or your client's domain):

1. In your domain registrar DNS settings (Route 53, GoDaddy, Cloudflare, or Namecheap), add `A` records:
   - `@` → `YOUR_EC2_PUBLIC_IP`
   - `www` → `YOUR_EC2_PUBLIC_IP`
2. On EC2, update Nginx `server_name`:
   ```bash
   sudo sed -i 's/server_name _;/server_name elora-atelier.in www.elora-atelier.in;/' /etc/nginx/sites-available/elora-couture
   sudo nginx -t && sudo systemctl reload nginx
   ```
3. Install free Let's Encrypt SSL via Certbot:
   ```bash
   sudo apt-get install -y certbot python3-certbot-nginx
   sudo certbot --nginx -d elora-atelier.in -d www.elora-atelier.in
   ```
Certbot automatically configures HTTPS on port `443`, redirects HTTP → HTTPS, and auto-renews certificates.

---

## 7. Quick Troubleshooting & Monitoring Commands on EC2

| Check | Command on EC2 |
|---|---|
| See if Node backend is online | `pm2 status` |
| View live API request logs | `pm2 logs elora-couture-api --lines 50` |
| Restart backend API | `pm2 restart elora-couture-api` |
| Test Nginx config & reload | `sudo nginx -t && sudo systemctl reload nginx` |
| Inspect persisted JSON database | `ls -lh ~/elora-couture/ec2-deploy/data/elora-state.json` |
| Check port 5000 & port 80 listeners | `ss -tulnp \| grep -E '80\|5000'` |

**Common Issues Fixed Fast:**
- **Browser shows old S3 site?** Unregister service worker / clear cache or press `Ctrl + F5`. Make sure both `index.html` and `assets/` from `dist/` are public via ACL.
- **`502 Bad Gateway` on `/api/health`?** Run `pm2 restart elora-couture-api` and verify `~/elora-couture/ec2-deploy/server.js` is running on `127.0.0.1:5000`.
- **Site loads locally but times out from public IP?** In **AWS Console → EC2 → Security Groups → Inbound rules**, confirm **Port 80 (HTTP)** allows `0.0.0.0/0`.
