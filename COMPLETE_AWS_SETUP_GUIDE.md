# ÉLORA Couture — Complete AWS Console (EC2, S3, Lambda, DynamoDB) & Internship Setup Guide

This guide is attached directly to your project codebase (`C:\Users\mohan\.gemini\antigravity\scratch\elora-couture\`) so you never get stuck during your internship, live demo, or client presentation.

---

## 1. Project Folder Map (What Every File Does)

| File / Folder | Purpose |
|---|---|
| `index.html` | Complete ÉLORA Couture Website + Admin CMS (11 tabs) + Pre-wired AWS Live Sync |
| `aws-sync/lambda_function.py` | Python 3.12 AWS Lambda backend that reads/writes DynamoDB (chunked + readable rows) |
| `ec2-deploy/server.js` | Node.js EC2 backend API (`/api/health`, `/api/state`) managed by PM2 |
| `ec2-deploy/ecosystem.config.cjs` | PM2 process manager configuration (`elora-couture-api`) |
| `ec2-deploy/nginx-elora.conf` | Nginx config serving `index.html` on port `80` and proxying `/api/` to port `5000` |
| `ec2-deploy/setup-ec2.sh` | Automated Ubuntu EC2 setup script (installs Nginx, Node.js 20, PM2) |
| `ELORA_MASTER_PROMPT.md` | Full 22-phase React + Vite + Express + PostgreSQL + Prisma specification |
| `elora-platform/` | Phase 1 starter for the full-stack PostgreSQL + Express build |
| `COMPLETE_AWS_SETUP_GUIDE.md` | This complete step-by-step guide |

---

## 2. Website Login Credentials & Permissions

- **Admin Login (Full 100% Edit Control):**
  - Open website → click **Admin** tab
  - **Administrator ID:** `admin` *(or `concierge@elora-atelier.in`)*
  - **Security Password:** `admin123`
  - *(To change the password in code: search `p === 'admin123'` inside `handleAdminLogin` in `index.html`.)*
- **Member Login (User View — View, Style, Profile Photo, Bag & Booking Only):**
  - Click **Sign In** tab
  - **Email:** `abinaya231207@gmail.com`
  - **Password:** `Abinaya123`
- **New Member Sign-Up:**
  - Click **Sign Up** tab → enter Name, Email, Password → generates `ELR-2026-XXXX` Pass.

---

## 3. AWS Console Part A — DynamoDB Table Setup

> **Rule #1:** Create **DynamoDB**, **Lambda**, and **EC2/S3** in the **same AWS Region** (for your current URL: **`ap-southeast-2` Asia Pacific – Sydney**).

1. Open **AWS Console → DynamoDB**.
2. Check the **top-right region dropdown** and select **Asia Pacific (Sydney) `ap-southeast-2`**.
3. Click **Tables → Create table**.
4. Enter exact details:
   - **Table name:** `EloraCoutureState` *(exact capitalization)*
   - **Partition key:** `id` *(lowercase)*
   - **Type:** `String`
5. Keep **Default settings** → click **Create table**.
6. Wait until **Status** is **Active**.

---

## 4. AWS Console Part B — Lambda Function + IAM + Function URL

1. Open **AWS Console → Lambda** (in `ap-southeast-2` Sydney).
2. Click **Create function → Author from scratch**:
   - **Function name:** `elora-couture-sync`
   - **Runtime:** `Python 3.12`
   - **Execution role:** Create a new role with basic Lambda permissions
3. Click **Create function**.
4. Under **Code source**, open `lambda_function.py`, replace all text with `aws-sync/lambda_function.py`, and click **Deploy**.
5. **Increase Timeout:**
   - Go to **Configuration → General configuration → Edit**.
   - Set **Memory** to `256 MB` and **Timeout** to `0 mins 15 secs` → click **Save**.
6. **Attach DynamoDB Permission:**
   - Go to **Configuration → Permissions** → click the blue **Role name** link (`elora-couture-sync-role-...`).
   - In the IAM tab, click **Add permissions → Attach policies**.
   - Search `AmazonDynamoDBFullAccess` → check it → click **Add permissions**.
7. **Create Public Function URL:**
   - Return to Lambda → **Configuration → Function URL → Create function URL**.
   - **Auth type:** `NONE`
   - **Configure cross-origin resource sharing (CORS):** **LEAVE UNCHECKED** *(Python already sends CORS headers; checking both causes browser CORS errors)*.
   - Click **Save** and copy the **Function URL** (e.g., `https://vhdvwe4wpu533wljnjcl32gaoi0eolfx.lambda-url.ap-southeast-2.on.aws`).
8. **Update `index.html` if you create a brand-new Lambda URL:**
   - Open `index.html`, find `const AWS_LAMBDA_API_URL = "...";` near the top of `<script>`, and paste your URL without a trailing `/`.
9. **Test Lambda in Browser:**
   - Open `<YOUR_LAMBDA_URL>/state` in a browser tab. You should see JSON (`{"db": null, "updatedAt": 0}` before first seed, or `{"db": {...}}` after seeding).

---

## 5. AWS Console Part C — Host on AWS S3 (Public ACL Method)

1. Open **AWS Console → S3** → click **Create bucket** (or open your existing bucket):
   - **Bucket name:** globally unique lowercase name (e.g., `elora-couture-internship-2026`)
   - **Object Ownership:** Select **ACLs enabled** (and **Bucket owner preferred**)
   - **Block Public Access:** **Uncheck** *"Block all public access"* and check the acknowledgement box.
   - Click **Create bucket**.
2. Open your bucket → click **Upload → Add files** → select `index.html` → click **Upload**.
3. After upload completes, check the box next to `index.html` → click **Actions → Make public using ACL → Make public**.
4. Click `index.html` and copy its **Object URL** (e.g., `https://your-bucket.s3.ap-southeast-2.amazonaws.com/index.html`).
5. Open the Object URL (`Ctrl + F5` hard refresh if replacing an older version).
6. Wait ~2 seconds for initial seed, then check **DynamoDB → `EloraCoutureState` → Explore table items → Run** to see `DRESS#...`, `MODEL#...`, `USER#...`, `BOOKING#...`, and `CONFIG#site` rows stored inside DynamoDB.

---

## 6. AWS Console Part D — Deploy on AWS EC2 (Ubuntu + Nginx + PM2)

### Step 1: Launch Ubuntu EC2 Instance
1. Open **AWS Console → EC2 → Instances → Launch instances**.
2. Set:
   - **Name:** `elora-couture-ec2`
   - **AMI:** **Ubuntu Server 24.04 LTS** (or `22.04 LTS`)
   - **Instance type:** `t2.micro` or `t3.micro`
   - **Key pair:** Click **Create new key pair** → name it `elora-key` → format `.pem` → save to `Downloads`.
   - **Firewall (Security Group):** Check ALL THREE:
     - Allow SSH (`22`)
     - Allow HTTP (`80`)
     - Allow HTTPS (`443`)
3. Click **Launch instance**, wait until **Running**, and copy the **Public IPv4 address**.

### Step 2: Upload Code to EC2

#### Method 1 — From Windows PowerShell (`scp`)
Open PowerShell in `Downloads` (`cd $HOME\Downloads`) and run:
```powershell
ssh -i .\elora-key.pem ubuntu@YOUR_EC2_PUBLIC_IP "mkdir -p ~/elora-couture"
scp -i .\elora-key.pem -r C:\Users\mohan\.gemini\antigravity\scratch\elora-couture\index.html C:\Users\mohan\.gemini\antigravity\scratch\elora-couture\ec2-deploy ubuntu@YOUR_EC2_PUBLIC_IP:~/elora-couture/
```

#### Method 2 — If Internship Wi-Fi Blocks Port 22 (`ssh`/`scp`)
1. In AWS Console → **EC2 → Instances**, select `elora-couture-ec2` → click **Connect → EC2 Instance Connect → Connect** (opens terminal directly in your browser!).
2. If your code is in a GitHub repo, run `git clone <YOUR_REPO_URL> ~/elora-couture`, OR create the files via `mkdir -p ~/elora-couture/ec2-deploy`.

### Step 3: Run the Automated EC2 Script
In the EC2 terminal:
```bash
cd ~/elora-couture/ec2-deploy
sed -i 's/\r$//' setup-ec2.sh nginx-elora.conf
chmod +x setup-ec2.sh
./setup-ec2.sh
```
This installs **Nginx**, **Node.js 20**, and **PM2**, publishes `index.html` to `/var/www/elora-couture/index.html`, starts `elora-couture-api` on port `5000`, and enables Nginx on port `80`.

### Step 4: Verify EC2 Deployment
- Open `http://YOUR_EC2_PUBLIC_IP/` in Chrome, mobile, or tablet.
- Open `http://YOUR_EC2_PUBLIC_IP/api/health` → should show `{"ok": true, "service": "ÉLORA Couture EC2 Backend", ...}`.
- Check PM2 anytime on EC2: `pm2 status` and `pm2 logs elora-couture-api`.

### Step 5: Updating Your Website on EC2 Later
Whenever you edit `index.html` on Windows:
```powershell
scp -i .\elora-key.pem C:\Users\mohan\.gemini\antigravity\scratch\elora-couture\index.html ubuntu@YOUR_EC2_PUBLIC_IP:~/elora-couture/index.html
ssh -i .\elora-key.pem ubuntu@YOUR_EC2_PUBLIC_IP "sudo cp ~/elora-couture/index.html /var/www/elora-couture/index.html"
```

### Step 6: Optional Custom Domain + Free HTTPS
Point your domain `A` record (`@` and `www`) to `YOUR_EC2_PUBLIC_IP`, then run on EC2:
```bash
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

---

## 7. Quick Troubleshooting ("Never Get Stuck Again")

| Problem / Error | Exact Fix |
|---|---|
| `ResourceNotFoundException` in Lambda | Your `EloraCoutureState` DynamoDB table is in a different AWS region than Lambda (switch DynamoDB to `ap-southeast-2` and create `EloraCoutureState` with Partition key `id` String). |
| `Access-Control-Allow-Origin` has multiple values `*, *` | In Lambda → Configuration → Function URL → Edit, **UNCHECK** `Configure CORS` and Save. |
| Changes made on Laptop 1 don't show on Laptop 2 / Mobile | Make sure `AWS_LAMBDA_API_URL` is set in `index.html`, upload the updated `index.html` to S3/EC2, and press `Ctrl + F5` on old browsers. Verify header pill shows **AWS Live**. |
| S3 Object URL shows `AccessDenied` | In S3 → Bucket Permissions: enable ACLs, unblock public access, and run **Actions → Make public using ACL** on `index.html`. |
| `setup-ec2.sh: /usr/bin/env: 'bash\r': No such file or directory` | Run `sed -i 's/\r$//' setup-ec2.sh nginx-elora.conf` before `./setup-ec2.sh`. |
| Browser shows old version after upload | Press `Ctrl + Shift + R` / `Ctrl + F5` or test in an Incognito/Private window. |
| `ssh` says `UNPROTECTED PRIVATE KEY FILE` on Windows | Right-click `elora-key.pem` → Properties → Security → Advanced → Disable inheritance → Remove other users so only your Windows user has Read access. |
