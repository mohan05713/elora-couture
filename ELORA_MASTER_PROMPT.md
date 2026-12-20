# COMPLETE MASTER PROMPT — ÉLORA PREMIUM COUTURE WEBSITE & ATELIER MANAGEMENT SYSTEM

Act as a senior full-stack developer, UI/UX designer, database architect, security engineer, and AWS deployment specialist.

Build a complete, premium, responsive **Indian & Global Haute Couture Fashion Website and Atelier Management System (`ÉLORA | Fashion • Style • Elegance`)**. This must be a fully functional dynamic application, not just a static website or frontend prototype.

Before coding:
1. Inspect the existing project (`index.html`, `aws-sync/`) and preserve working code.
2. Build in small phases and test every phase.
3. Explain every step in beginner-friendly language.

---

## 1. Technology Stack

- **Frontend:** React + Vite
- **Styling:** Tailwind CSS (Luxury Silk `#F8F6F1`, Mist `#EAE3D8`, Obsidian `#171717`, Champagne Gold `#C6A477` palette + Apple Liquid Glass aesthetic)
- **Backend:** Node.js + Express
- **Database:** PostgreSQL + Prisma
- **Authentication:** Secure login (`bcrypt` + HTTP-only JWT cookies) and role-based authorization (`SUPER_ADMIN`, `MANAGER`, `STYLIST`, `MEMBER`)
- **Hosting:** AWS EC2 Ubuntu, Nginx and PM2
- **Images & Media:** AWS S3 (presigned/verified uploads with automatic optimization)
- **Payments:** Razorpay (online checkout for Couture VIP Memberships & Garment/Fitting Reservations)
- **Emails:** Amazon SES
- **Domain:** Custom domain (`elora-atelier.in`) with HTTPS

---

## 2. Public Website

Create these pages:
- **Home** (Hero with animations, 24K Zari Thread Clarification, Signature Dresses, Handcrafted Accessories, Charcoal Sketching & Cloth Material Transformation Lab, Curated Moodboards)
- **Maison & Heritage (About Us)** (Showrooms across India + Separate Top 3 Global Fashion Capitals: France, Italy, Japan + 100% Traceable Silk & 24K Zari story)
- **Couture Dress Collections (22+ Dresses)** (Bridal Sarees, Bridal Lehengas, Evening Gowns, Power Tailoring, Ethnic Couture, Menswear Couture, Western Luxe, Winter Couture, Sustainable Couture — showing Crafted By, Material Used, Fashion Followed By, Price, Craft Hours, and Side-by-Side Dress Comparator)
- **Handcrafted & Luxury Accessories (10+ Pieces)** (24K Temple Gold Jewellery, Jaipur Kundan & Meenakari, Pearl Chokers, Zardozi Potlis, Minaudières, Silk Heels, Bridal Juttis, Kashmir Pashmina, Couture Belts)
- **Couture Club VIP Plans** (1, 2, 3, 6 Months & 1 Year VIP Patron Passes)
- **Master Designers & Top Models** (6 Master Couturiers + 8 Runway Models with comp cards)
- **Atelier & Couturier Achievements** (Handloom Guild Honours, Couture Week Awards, Heritage Craft Citations)
- **Virtual Atelier & 2026 Fashion Radar** (With interactive User Guide Popups + Cancel/Dismiss)
- **Lookbook Gallery** (Read-only curated visual showcase for users; Admin-only editing)
- **Reviews & Ratings**
- **Contact Us & Salon Booking** (`ELR-2026-XXXX` Reference ID generation)
- **Login & Registration** (with live 5-column animated couture waterfall synced to uploaded photos)

### Indian Showrooms & Contact Information:
- **Bengaluru Flagship:** No. 18, Lavelle Road Luxury Arcade, Bengaluru – 560001 (`+91 80 4128 9200`)
- **Chennai Heritage Salon:** No. 29, Khader Nawaz Khan Road, Nungambakkam, Chennai – 600006 (`+91 44 2815 4490`)
- **Mumbai Couture House:** Heritage Courtyard, Kala Ghoda, Fort, Mumbai – 400001 (`+91 22 4903 7711`)
- **New Delhi Mehrauli Atelier:** One Style Mile, Kalka Das Marg, Mehrauli, New Delhi – 110030 (`+91 11 4602 5588`)
- **Email:** `concierge@elora-atelier.in`

Add a **floating WhatsApp Concierge button** with a prefilled couture inquiry message. Do not create an internal live chat.

---

## 3. Member (Patron) Dashboard

Include:
- Personal profile and profile picture upload (also feeds Login waterfall)
- Name, phone, date of birth, city and contact information
- **Bespoke Body & Tailoring Measurements** (Bust/Chest, Waist, Hips, Shoulder, Height, Sleeve Length, Blouse/Sherwani fit notes & measurement history)
- **Couture Fit & Silhouette Calculator** (India/EU/US Size Index, Silhouette Fit Category, and Size History)
- VIP Couture Club Membership status, start date and expiry date
- VIP Membership renewal & garment booking (`ELR-2026-XXXX`)
- Payment history and downloadable receipts
- Reviews and ratings submission
- In-app notifications
- **Private Fabric Sensitivity & Fitting Notes** section (encrypted)

Members can edit only their own permitted information. Never allow members to edit public Dresses, Accessories, Models, Designers, Lookbook Gallery, or Website Theme.

---

## 4. VIP Couture Club Membership Management

Provide these VIP Couture Club durations (covering Priority Bridal Trials, Free Custom Alterations, 24K Zari Care & Muslin Archiving, and Pre-Launch Lookbook Access):
- **1 Month**
- **2 Months**
- **3 Months**
- **6 Months**
- **1 Year**

Only the **Super Admin** can create, edit, activate, deactivate, and change VIP plan prices.

Members can purchase and renew VIP plans or pay garment booking deposits online using **Razorpay**. Verify Razorpay signatures on the backend before activating or extending memberships/bookings. Maintain payment records, renewal history, and PDF/HTML receipts.

---

## 5. Private Fabric Sensitivity, Skin Allergy & Fitting Notes

Allow members to privately enter:
- Textile & dye sensitivities (e.g., Raw Silk, Wool, Nickel/Brass clasp allergies, Botanical dyes)
- Skin conditions or delicate-skin lining requirements
- Past posture/shoulder/joint injuries affecting garment drape or heel height
- Mobility or fitting accommodations (e.g., wheelchair-friendly bridal trial room, lightweight saree/lehenga weight cap)
- Emergency contact name and phone (for long bridal fitting sessions)
- Additional bespoke comfort notes
- Privacy declaration & consent

This data must remain strictly private. Use AES-256 encryption at rest for sensitive notes, HTTPS, backend authorization, access audit logs, and secure backups.

Members can view and update their own notes. Stylists and Showroom Managers must not have access by default. Super Admin access must be restricted and logged in audit logs. Never display sensitivity notes publicly.

---

## 6. Admin and Super Admin Dashboard

Create:
- Dashboard overview (Orders, Bookings, VIP Members, Catalog Value, Net Profit)
- Member management
- Master Designer & Top Model Roster management
- Dress (22+) & Handcrafted Accessory (10+) Catalog management
- Lookbook Gallery management (Admin-only upload/edit/delete)
- VIP Membership Plan management
- Payment & Booking (`ELR-2026-XXXX`) management
- **Salon Staff & Fitting Appointment Attendance management**
- Revenue analytics
- Expense management (including **Monthly Showroom Rent**)
- Reviews management
- **Couturier & Atelier Achievements management**
- Private Fabric Sensitivity / Allergy management (authorized & audited)
- Amazon SES email & in-app notifications
- Complete Website Customization (Visual Builder + Settings)
- Admin profile and security settings
- Audit logs

Roles (enforced on backend middleware):
- `SUPER_ADMIN`
- `MANAGER` (Showroom Manager)
- `STYLIST` (Designer / Stylist)
- `MEMBER` (Patron)

Only `SUPER_ADMIN` can customize and publish the public website or change VIP plan pricing. Public registration must never create a `SUPER_ADMIN` account.

---

## 7. Monthly Showroom Rent & Net Profit Calculation — IMPORTANT

Create a dedicated **Monthly Showroom Rent** setting in Expense Management (supporting Indian showrooms: Bengaluru, Chennai, Mumbai, New Delhi).

The Super Admin can:
- Set the monthly showroom rent amount (per showroom or consolidated).
- Update the rent whenever a lease changes.
- Set the effective date of a new rent amount.
- View rent recorded/paid for each month.
- View monthly and yearly rent totals.

Showroom rent is a recurring monthly operating expense and must automatically be included in profit calculations for every applicable month without requiring manual re-entry each month, and without double-counting if a rent payment is also logged manually.

Other couture operating expense categories:
- Weaver & Karigar Wages / Salaries
- Pure Mulberry Silk & 24K Zari Raw Material
- Electricity & Showroom Lighting
- Loom / Sewing Equipment & Repairs
- Showroom Maintenance
- Runway Shows & Marketing
- Other Expenses

**Profit Calculation:**
`Net Profit = Total Verified Revenue − (Other Operating Expenses + Monthly Showroom Rent)`

Example:
- Monthly revenue: `₹4,50,000`
- Other operating expenses (weaver wages, silk, electricity): `₹1,80,000`
- Monthly showroom rent: `₹95,000`
- Net profit: `₹1,75,000`

Show monthly, quarterly, and yearly financial reports using the rent amount applicable to each historical period.

---

## 8. Atelier & Master Couturier Achievements

Create a public **Atelier Achievements** section showcasing verified honours (e.g., Silk Mark Craft Excellence, National Handloom Guild Citations, Bridal Couture Awards).

Super Admin can:
- Add, edit, and delete achievements
- Upload photos and certificates to AWS S3
- Add award/exhibition names, categories, medals, dates, and descriptions
- Publish or hide achievements and change display order

Newly published achievements appear automatically on the public website. Never invent awards or qualifications.

---

## 9. Complete Website Customization

Only `SUPER_ADMIN` can customize and publish the entire public website:
- Website name, domain, logo, and favicon
- Colors, fonts, text sizes, and corner radius
- Backgrounds and animations (speed, ambient orbs, magnetic cursor, login waterfall)
- Home, Maison, Showrooms, Virtual Atelier, 2026 Radar, Lookbook, Contact, Login & User Page content
- Navigation and footer links
- Designers, Models, Dresses, Accessories, and VIP Plan presentation

Provide both:
1. Visual drag-and-drop section builder.
2. Settings-based customization panel.

Include desktop/tablet/mobile preview, draft saving, publishing, and previous-version restoration. Store content/themes in PostgreSQL and media in AWS S3.

---

## 10. Email & Notifications (Amazon SES)

Use Amazon SES for:
- Registration welcome email (with `ELR-2026-XXXX` Pass)
- VIP Membership / Couture Booking confirmation
- Razorpay Payment receipt
- Membership expiry reminder 7 days & 1 day before expiry
- Renewal confirmation
- Password reset
- Admin private collection / trunk-show announcements

Include editable email templates, scheduled cron/background jobs, notification history, and in-app notifications.

---

## 11. Security & Development Phases

Implement bcrypt password hashing, JWT HTTP-only cookies, Zod/Joi input validation, AES-256 encryption for private sensitivity notes, Razorpay HMAC-SHA256 webhook/order verification, S3 presigned uploads, database backups, and immutable audit logs. Never expose secrets in frontend code.

Build in 22 structured phases:
1. Windows development environment setup
2. React & Vite + Tailwind CSS frontend setup
3. Premium public couture website (migrating ÉLORA sections & Zari guide)
4. Node.js + Express backend setup
5. PostgreSQL + Prisma schema & migrations
6. Authentication & RBAC roles
7. Patron Member dashboard
8. Bespoke Measurements & Couture Fit Calculator
9. Private Fabric Sensitivity & Allergy notes (encrypted)
10. VIP Couture Club Membership plans
11. Razorpay payment & booking verification
12. Super Admin dashboard
13. Designer, Model & Atelier Achievements management
14. Showroom Fitting & Staff Attendance management
15. Revenue, Expenses, Recurring Monthly Showroom Rent & Net Profit analytics
16. Reviews & ratings
17. AWS S3 media uploads
18. Amazon SES email & reminders
19. Complete Visual Drag-and-Drop Website Customizer
20. Security testing & bug fixing
21. AWS EC2 Ubuntu + Nginx + PM2 deployment
22. Custom domain, HTTPS (Certbot SSL) & final verification
