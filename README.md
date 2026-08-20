# Energy Dignity Index

> An interactive software model comparing the distributional social welfare return of rural household electrification against traded carbon credits.

[![Deploy to GitHub Pages](https://github.com/actions/workflows/deploy.yml/badge.svg)](https://github.com)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](https://opensource.org/licenses/Apache-2.0)

---

## 🌟 Overview

The **Energy Dignity Index** models the microeconomic and welfare dynamics of energy poverty alleviation. Unlike standard linear economics that values electricity purely as a commodity ($/kWh), this tool applies **Amartya Sen's Capability Approach** paired with **Atkinson Distributional Social Welfare Weighting** to quantify the true human value of the transition from $e = 0 \rightarrow e > 0$.

### Core Mathematical Model

#### 1. Energy Dignity Value (EDV) Curve
$$\text{EDV}(e) = \alpha \cdot \mathbf{1}(e > 0) + (1 - \alpha) \cdot \sum_j w_j \cdot C_j(e)$$

Where:
- $\alpha$: Dignity-of-connection share (step jump at $e > 0$)
- $C_j(e) = \frac{1}{1 + \exp\left(-\frac{e - \mu_j}{s_j}\right)}$: Sigmoid capability unlock functions for:
  - **Lighting** ($\mu=0.10, s=0.05, w=0.15$)
  - **Connectivity** ($\mu=0.50, s=0.20, w=0.15$)
  - **Education** ($\mu=0.80, s=0.30, w=0.20$)
  - **Health** ($\mu=1.50, s=0.50, w=0.20$)
  - **Safety** ($\mu=0.30, s=0.15, w=0.10$)
  - **Income Generation** ($\mu=3.00, s=1.00, w=0.20$)

#### 2. Distributional Social Welfare Weighting (SWW)
$$\text{SWW}(y) = \left(\frac{y_{\text{ref}}}{y}\right)^\eta \quad (\text{with } y_{\text{ref}} = ₹65,000/\text{yr})$$

- $\eta$: Inequality-aversion parameter ($0.0 \le \eta \le 2.0$)
- $\text{Welfare}_{\text{elec}} = \Delta\text{EDV} \times 40,000 \times N_{\text{households}} \times \text{SWW}(y_{\text{village}})$
- $\text{Welfare}_{\text{carbon}} = \text{Price} \times \text{Tonnes} \times \text{SWW}(y_{\text{buyer}})$

#### 3. Dignity-Adjusted Welfare Return (DAWR)
$$\text{DAWR} = \frac{\text{Welfare}}{\text{Cost}}$$

---

## 🚀 Quick Start (Local Development)

### Prerequisites
- Node.js 18+ or 20+
- npm 9+

### Installation & Run
```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/energy-dignity-index.git
cd energy-dignity-index

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev

# 4. Open http://localhost:3000 in your browser
```

### Production Build
```bash
npm run build
npm run preview
```

---

## 🌐 GitHub Deployment

### Option A: Automatic Deployment via GitHub Actions (Recommended)
1. Push this repository to GitHub on `main` or `master`.
2. In your GitHub repository, go to **Settings** → **Pages**.
3. Under **Build and deployment** → **Source**, select **GitHub Actions**.
4. The included `.github/workflows/deploy.yml` workflow will automatically build and publish your app.

### Option B: Manual static deployment
Run `npm run build` — the static output in `/dist` is pre-configured with relative paths (`base: './'`) and can be hosted on GitHub Pages, Vercel, Netlify, Cloudflare Pages, or AWS S3.

---

## 🎨 Design Philosophy

- **Aesthetic**: Dusk turning to lamplight — deep indigo background (`#0F1729`), warm gold (`#F2B705`) for electrification, ember orange (`#C4622D`) for carbon credit offsets.
- **Typography Pairing**: **Fraunces** (Human dignity) + **IBM Plex Mono** (Algorithmic rigor).
- **Zero Black Boxes**: Full step-by-step arithmetic derivation ledger included live in the UI.

---

## 📄 License
Licensed under Apache-2.0.
