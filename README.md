# FreshFlip — Product Planning & Pricing Tool

A polished, offline-first static web app that takes **one new product** from raw idea to launch-ready pricing and distribution strategy — built for **Innovation & Entrepreneurship (Assignment 2 of 3)**.

- **Live Demo:** `https://<your-username>.github.io/<your-repo>/` *(replace after deploying to GitHub Pages)*
- **Repository:** `https://github.com/<your-username>/<your-repo>` *(replace after pushing to GitHub)*

---

## Screenshots

| Desktop Dashboard | Break-Even Chart | Mobile View (360px) |
| --- | --- | --- |
| `![Dashboard screenshot](screenshots/dashboard.png)` | `![Break-even chart](screenshots/breakeven.png)` | `![Mobile view](screenshots/mobile.png)` |

*(Tip: add screenshots to a `screenshots/` folder and remove the backticks above.)*

---

## Product Idea: FreshFlip (Why It Is Original)

**FreshFlip** is a reusable, dishwasher-safe food-container lid with a built-in **7-day freshness timer dial** and a **color-changing indicator strip** (`green → amber → red`) that shows at a glance how many days remain before leftovers spoil.

- **Target customers:** University students, busy working professionals, and small families.
- **Problem solved:** Leftovers get pushed to the back of the fridge, forgotten, and thrown away — wasting grocery money and creating avoidable household food waste.
- **Why it is original:** Unlike standard airtight lids or plain static date dials that still require mental math ("When was Tuesday?"), FreshFlip combines a universal reusable lid with an immediate visual urgency cue (**green = fresh**, **amber = eat soon**, **red = spoiling**) — with zero batteries, no companion app, and full offline simplicity.

All FreshFlip data comes pre-loaded so the planner looks complete on first open, and **every single field can be edited, deleted, or reset**.

---

## Features Mapped to the 8 Assignment Requirements

| # | Assignment Requirement | What Was Built |
| --- | --- | --- |
| 1 | **Idea Board** | Add, edit, and delete product ideas shown as cards. Each idea tracks title, description, target customer, problem solved, and creation date. Modal form enforces required title validation; deleting prompts a confirmation dialog. Pre-loaded with 5 original ideas (FreshFlip featured). |
| 2 | **Weighted Scorecard** | 6 editable criteria with percentage weights (defaults sum to 100%: Market Size 25%, Profit Potential 20%, Technical Feasibility 15%, Differentiation 15%, Fit with Our Capabilities 15%, Time to Market 10%). Rate every idea 1–5 with live sliders. Displays a live-ranked table with progress bars, highlights `#1`, assigns **Go (≥70) / Maybe (50–69) / Drop (<50)** badges, warns if weights do not sum to 100%, and includes a one-click **Normalize weights** button. |
| 3 | **Stage Tracker** | All 7 NPD stages in exact order (*Idea Generation → Screening → Concept Development → Commercial Feasibility → Product Development → Test Marketing → Commercialization*) with a clickable visual stepper, overall `% complete` progress bar, highlighted current stage, status dropdown (`Not started` / `In progress` / `Done`), target date, and notes field. |
| 4 | **Pricing Calculator** | Inputs for currency (`USD`, `PKR`, `EUR`, `GBP`), unit variable cost, fixed launch costs, my selling price, competitor name & price, and desired profit margin %. Live outputs: unit margin (`$` and `%`), cost-plus suggested price, difference vs. competitor (`$` and `%`), positioning badge (**Premium / At parity / Discount**), visual comparison bars, and a plain-language interpretation. Blocks negative numbers and divide-by-zero errors. |
| 5 | **Pricing Factors Checklist** | 24 checkable items split evenly into **Internal factors** (*Marketing Objectives, Marketing-Mix Strategy, Costs, Organizational Considerations*) and **External factors** (*Market & Demand, Competitors' Costs/Prices/Offers, Economy, Resellers/Channel Partners, Government Regulations*). Every item supports an optional note and tracks live progress (`"X of 12 considered"` per group). |
| 6 | **Break-Even Chart** | Shares fixed cost, variable cost, and selling price directly with the Pricing Calculator so numbers stay synced. Computes break-even units (rounded up) and break-even revenue. Draws a responsive, offline SVG chart with Revenue, Total Cost, and Fixed Cost lines, marked break-even point, shaded Loss and Profit zones, labelled axes, and an interactive hover/touch tooltip. Gracefully warns when `price ≤ variable cost`. |
| 7 | **Distribution Picker** | Three selectable cards (**Direct**, **Indirect**, **Dual**) with descriptions, pros, cons, and FreshFlip-specific examples, plus a justification note. Includes reseller discount `%` and dual-channel sales mix controls with a live estimated net margin impact table across all three channels. |
| 8 | **Print-Friendly One-Page Summary** | Dedicated **Summary** view plus a **Print / Save as PDF** button (also reachable from the top bar on any tab). Custom `@media print` stylesheet hides navigation/buttons, forces crisp light colors, and formats all key metrics and a compact break-even SVG chart onto **exactly ONE A4 portrait page**. |

Plus a **Dashboard** summarizing total ideas, top-ranked idea & score, stage completion `%`, break-even units, and chosen distribution channel, with quick links to every section.

---

## Formulas Used

### 1. Weighted Scorecard (Normalized 0–100)

Each idea receives a score $s_i \in [1, 5]$ on criterion $i$ with weight $w_i \ge 0$:

$$\text{Weighted Score} = \frac{\sum_i \left(\frac{s_i}{5} \times w_i\right)}{\sum_i w_i} \times 100$$

**Worked example (FreshFlip default data):**
- Weights: $25 + 20 + 15 + 15 + 15 + 10 = 100$
- Scores: $5, 4, 4, 5, 4, 4$
- Total: $\frac{25(5) + 20(4) + 15(4) + 15(5) + 15(4) + 10(4)}{5} = \frac{125 + 80 + 60 + 75 + 60 + 40}{5} = \frac{440}{5} = \mathbf{88.0 / 100}$ (**Go**)

Decision thresholds: **Go** ($\ge 70$), **Maybe** ($50\text{–}69.9$), **Drop** ($< 50$).

### 2. Cost-Plus Suggested Price (Gross Margin on Price)

$$\text{Suggested Price} = \frac{\text{Unit Variable Cost}}{1 - \frac{\text{Desired Margin \%}}{100}}$$

Example: variable cost `4`, desired margin `50%` → `4 ÷ (1 − 0.50)` = **`$8.00`**.

### 3. Break-Even Point

$$\text{Contribution per Unit} = \text{Selling Price} - \text{Unit Variable Cost}$$

$$\text{Break-Even Units} = \left\lceil \frac{\text{Fixed Costs}}{\text{Selling Price} - \text{Unit Variable Cost}} \right\rceil$$

$$\text{Break-Even Revenue} = \text{Break-Even Units} \times \text{Selling Price}$$

**Worked example (FreshFlip default data):**
- Fixed costs = `5,000`, variable cost = `4`, selling price = `10`
- Exact break-even = `5000 ÷ (10 − 4)` = `833.33` → rounded up to **`834 units`**
- Break-even revenue = `834 × $10.00` = **`$8,340.00`**

If `sellingPrice ≤ unitVariableCost`, break-even is mathematically impossible and the app displays a warning instead of a broken chart.

---

## How to Run Locally

No build step, package manager, or server is required.

1. Download or clone this repository.
2. Double-click **`index.html`** to open it directly in any modern browser (Chrome, Edge, Firefox, Safari).

*(Plain scripts with a shared `window.FreshFlip` namespace are used instead of ES modules so the app works reliably both over `file://` and on GitHub Pages.)*

---

## Persistence, Backup & Data Safety

- **Single `localStorage` key:** `freshflip_product_planner_v1` with a `version: 1` schema field.
- **Auto-save:** Every edit saves automatically and pulses the **`Saved ✓`** indicator in the header.
- **Error resilience:** All storage reads/writes are wrapped in `try/catch`. If storage is blocked or contains corrupt JSON, the app falls back safely to the FreshFlip sample plan.
- **JSON Export:** Click **Export** to download `product-plan-YYYY-MM-DD.json`.
- **JSON Import:** Click **Import** and choose an exported JSON file. The structure is validated before replacing existing state.
- **Reset:** Click **Reset** to restore the original FreshFlip sample plan after confirming in the modal dialog.

---

## Project Structure

```text
/
├── index.html          # Semantic app shell, header controls & tab panels
├── css/
│   ├── styles.css      # Mobile-first layout, dark/light theme & components
│   └── print.css       # Dedicated @media print rules for 1-page A4 Summary
├── js/
│   ├── state.js        # Sample data, localStorage store, safe DOM helpers & math
│   ├── ideas.js        # Idea Board CRUD cards & validated modal
│   ├── scorecard.js    # Weighted criteria, sliders, live ranking & normalize
│   ├── stages.js       # 7-stage NPD stepper & notes editor
│   ├── pricing.js      # Pricing calculator, competitor bars & interpretation
│   ├── checklist.js    # Internal & External pricing factors checklist
│   ├── breakeven.js    # Break-even metrics & interactive SVG chart
│   ├── distribution.js # Direct / Indirect / Dual picker & margin impact table
│   ├── summary.js      # Executive one-page printable summary
│   └── app.js          # Dashboard, navigation, keyboard tabs & import/export
├── .gitignore
└── README.md
```

---

## Tech Stack

- **HTML5** — semantic landmarks, accessible tablist & modal attributes
- **CSS3** — custom properties, Flexbox/Grid, `clamp()`, `@media (prefers-color-scheme: dark)`, `@media print`
- **Vanilla JavaScript (ES5/ES6 compatible)** — modular IIFEs, zero frameworks, zero external CDNs, custom SVG charting
- **Zero dependencies** — works 100% offline

---

## Accessibility & Responsiveness

- Mobile-first layout verified with **zero horizontal scroll** at **360px**, **768px**, and **1280px**.
- Top tab bar on desktop (`≥860px`) and scrollable fixed bottom tab bar on mobile.
- Minimum `44px` tap targets on mobile buttons, checkboxes, and inputs.
- Keyboard-navigable tabs (`ArrowLeft`, `ArrowRight`, `Home`, `End`), `Escape`-closable modals, skip-to-content link, visible focus rings, and explicit `<label>` associations on all controls.
- Strict XSS safety: user text is always inserted via `textContent` / safe DOM builders — never raw `innerHTML`.
- Automatic dark/light mode respecting `prefers-color-scheme`.

---

## Deployment Guide (GitHub Pages)

All file paths are relative, so the site works cleanly at `https://<username>.github.io/<repo>/`.

1. Create a new public repository on GitHub (e.g., `freshflip-product-planner`). **Do not** initialize it with a README or `.gitignore`.
2. In your project folder, link and push your local git repo:
   ```bash
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
3. On GitHub, open **Settings → Pages**.
4. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
5. Choose branch **`main`** and folder **`/ (root)`**, then click **Save**.
6. Wait 1–2 minutes and refresh the Pages settings screen to copy your live URL:
   `https://<your-username>.github.io/<your-repo>/`

**Alternative (Netlify Drop):** Visit https://app.netlify.com/drop, drag the project folder onto the page, and get an instant HTTPS live URL in seconds.

---

## Known Limitations & Future Improvements

- **Browser-local storage:** Data lives in the current browser unless exported as JSON (no cloud sync or multi-user accounts).
- **Single product plan per workspace:** The assignment targets one product from idea to market; future versions could support switching between multiple saved product portfolios.
- **Static currency conversion:** Changing currency updates symbols and formatting without fetching live FX rates (so the app stays 100% offline).
- **Possible future enhancements:** Sensitivity table for break-even across price scenarios, drag-and-drop idea reordering, and CSV export of the scorecard table.

---

## Author & Course

- **Course:** Innovation & Entrepreneurship (Assignment 2 of 3 — Product Planning and Pricing Tool)
- **Author:** `[Your Full Name]`
- **Student ID:** `[Your Student ID]`
- **Semester:** `[e.g., Fall 2026 / 5th Semester]`
