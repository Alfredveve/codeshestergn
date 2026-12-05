"""Génère les illustrations SVG des formations (style commun Codeshestergn).

Usage : python scripts/gen_formation_images.py
Sortie : frontend/public/images/formations/<slug>.svg
"""
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "frontend/public/images/formations"
W, H = 1200, 675
INK, INK2, INK3 = "#0c1324", "#151e36", "#24304f"
BRAND, BRAND2, CREAM = "#fbad2b", "#f08a10", "#fff8eb"
GREEN, RED, YELLOW = "#009460", "#ce1126", "#fcd116"
SLATE, SLATE2 = "#cbd5e1", "#64748b"


def frame(title: str, body: str, accent: str = BRAND) -> str:
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" role="img" aria-label="{title}">
  <title>{title}</title>
  <defs>
    <radialGradient id="glowA" cx="85%" cy="15%" r="60%"><stop offset="0" stop-color="{accent}" stop-opacity=".35"/><stop offset="1" stop-color="{accent}" stop-opacity="0"/></radialGradient>
    <radialGradient id="glowB" cx="8%" cy="95%" r="55%"><stop offset="0" stop-color="{GREEN}" stop-opacity=".28"/><stop offset="1" stop-color="{GREEN}" stop-opacity="0"/></radialGradient>
    <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M48 0H0V48" fill="none" stroke="#fff" stroke-opacity=".05"/></pattern>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="18" stdDeviation="22" flood-color="#000" flood-opacity=".45"/></filter>
  </defs>
  <rect width="{W}" height="{H}" fill="{INK}"/>
  <rect width="{W}" height="{H}" fill="url(#grid)"/>
  <rect width="{W}" height="{H}" fill="url(#glowA)"/>
  <rect width="{W}" height="{H}" fill="url(#glowB)"/>
{body}
  <g><rect y="{H-8}" width="400" height="8" fill="{RED}"/><rect x="400" y="{H-8}" width="400" height="8" fill="{YELLOW}"/><rect x="800" y="{H-8}" width="400" height="8" fill="{GREEN}"/></g>
</svg>
"""


def window(x, y, w, h, fill=INK2, bar=INK3):
    """Fenêtre d'application avec barre de titre et trois pastilles."""
    return f"""  <g filter="url(#shadow)">
    <rect x="{x}" y="{y}" width="{w}" height="{h}" rx="18" fill="{fill}" stroke="#ffffff" stroke-opacity=".08"/>
    <path d="M{x} {y+18}a18 18 0 0 1 18-18h{w-36}a18 18 0 0 1 18 18v26H{x}z" fill="{bar}"/>
    <circle cx="{x+26}" cy="{y+22}" r="6" fill="{RED}"/><circle cx="{x+46}" cy="{y+22}" r="6" fill="{YELLOW}"/><circle cx="{x+66}" cy="{y+22}" r="6" fill="{GREEN}"/>
  </g>"""


def lines(x, y, widths, color=SLATE2, gap=26, h=10):
    return "\n".join(
        f'  <rect x="{x}" y="{y+i*gap}" width="{w}" height="{h}" rx="5" fill="{c if isinstance(c:=color, str) else c[i % len(c)]}"/>'
        for i, w in enumerate(widths)
    )


# --- 1. Bureautique : ordinateur portable, document et tableur -----------------
def bureautique():
    b = []
    # Portable
    b.append(f"""  <g filter="url(#shadow)">
    <rect x="330" y="150" width="540" height="340" rx="20" fill="{INK3}"/>
    <rect x="350" y="170" width="500" height="300" rx="8" fill="{CREAM}"/>
    <path d="M270 500h660l-40 40H310z" fill="{SLATE2}"/>
    <rect x="540" y="500" width="120" height="10" rx="5" fill="{INK3}"/>
  </g>""")
    # Document à gauche dans l'écran
    b.append(f'  <rect x="375" y="195" width="200" height="250" rx="8" fill="#fff" stroke="{SLATE}"/>')
    b.append(f'  <rect x="395" y="215" width="120" height="14" rx="4" fill="{INK}"/>')
    b.append(lines(395, 245, [160, 150, 160, 120, 155, 140, 90], color=SLATE, gap=24, h=8))
    # Tableur à droite
    gx, gy, cw, ch = 600, 195, 56, 36
    cells = []
    for r in range(7):
        for c in range(4):
            fill = BRAND if r == 0 else ("#fff" if (r + c) % 2 else "#f1f5f9")
            cells.append(f'<rect x="{gx+c*cw}" y="{gy+r*ch}" width="{cw}" height="{ch}" fill="{fill}" stroke="{SLATE}"/>')
    b.append("  " + "".join(cells))
    # Mini graphique en barres
    for i, hgt in enumerate([40, 70, 55, 95]):
        b.append(f'  <rect x="{gx+18+i*52}" y="{gy+7*ch-10-hgt}" width="22" height="{hgt}" rx="3" fill="{GREEN}" opacity=".85"/>')
    # Curseur et pastille arobase
    b.append(f'  <path d="M800 330l0 60 16-16 12 26 12-6-12-25 22-2z" fill="{INK}" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>')
    b.append(f"""  <g filter="url(#shadow)"><circle cx="960" cy="200" r="54" fill="{BRAND}"/>
    <text x="960" y="222" text-anchor="middle" font-family="Arial, sans-serif" font-size="62" font-weight="700" fill="{INK}">@</text></g>""")
    b.append(f"""  <g filter="url(#shadow)"><rect x="180" y="300" width="110" height="110" rx="24" fill="{GREEN}"/>
    <path d="M210 330h50M210 355h50M210 380h32" stroke="#fff" stroke-width="10" stroke-linecap="round"/></g>""")
    return frame("Formation bureautique et outils numériques", "\n".join(b))


# --- 2. Python & Django : éditeur de code, base de données, serveur ------------
def python_django():
    b = [window(160, 120, 600, 420)]
    code = [
        (190, [(INK3, 0), ]),
    ]
    rows = [
        [("#c084fc", 70), ("#e2e8f0", 160)],
        [("#64748b", 40), ("#fbad2b", 120), ("#e2e8f0", 90)],
        [("#64748b", 40), ("#64748b", 40), ("#34d399", 150)],
        [("#64748b", 40), ("#64748b", 40), ("#e2e8f0", 110), ("#fbad2b", 70)],
        [],
        [("#c084fc", 70), ("#e2e8f0", 200)],
        [("#64748b", 40), ("#38bdf8", 90), ("#e2e8f0", 140)],
        [("#64748b", 40), ("#64748b", 40), ("#34d399", 220)],
        [("#64748b", 40), ("#e2e8f0", 60), ("#fbad2b", 100)],
        [],
        [("#c084fc", 50), ("#e2e8f0", 120), ("#34d399", 90)],
    ]
    for i, row in enumerate(rows):
        y = 190 + i * 30
        b.append(f'  <text x="190" y="{y+9}" font-family="monospace" font-size="14" fill="{SLATE2}">{i+1:>2}</text>')
        x = 230
        for color, w in row:
            b.append(f'  <rect x="{x}" y="{y}" width="{w}" height="12" rx="6" fill="{color}"/>')
            x += w + 12
    # Base de données
    b.append(f"""  <g filter="url(#shadow)" transform="translate(860 150)">
    <path d="M0 30v150c0 22 50 40 110 40s110-18 110-40V30" fill="{INK3}"/>
    <ellipse cx="110" cy="30" rx="110" ry="40" fill="{BRAND}"/>
    <path d="M0 80c0 22 50 40 110 40s110-18 110-40M0 130c0 22 50 40 110 40s110-18 110-40" fill="none" stroke="{BRAND}" stroke-opacity=".6" stroke-width="5"/>
  </g>""")
    # Flux code -> base
    b.append(f'  <path d="M760 300C810 300 810 260 860 260" fill="none" stroke="{BRAND}" stroke-width="5" stroke-dasharray="12 10"/>')
    # Fusée de déploiement
    b.append(f"""  <g filter="url(#shadow)" transform="translate(905 420)">
    <circle cx="65" cy="65" r="80" fill="{GREEN}"/>
    <path d="M65 15c25 18 33 48 25 78H40c-8-30 0-60 25-78z" fill="#fff"/>
    <circle cx="65" cy="55" r="11" fill="{INK}"/>
    <path d="M40 93l-14 22 22-8M90 93l14 22-22-8" fill="#fff"/>
    <path d="M52 100h26l-13 26z" fill="{BRAND}"/>
  </g>""")
    return frame("Formation développement web avec Python et Django", "\n".join(b))


# --- 3. Front-end React & Tailwind : navigateur avec composants ----------------
def frontend_react():
    b = [window(150, 110, 700, 450)]
    # Barre d'adresse
    b.append(f'  <rect x="240" y="122" width="420" height="20" rx="10" fill="{INK}"/>')
    # Maquette de page
    b.append(f'  <rect x="180" y="175" width="640" height="56" rx="10" fill="{INK3}"/>')
    b.append(f'  <rect x="200" y="195" width="90" height="16" rx="8" fill="{BRAND}"/>')
    b.append(lines(560, 197, [50, 50, 50], color=SLATE2, gap=0, h=12).replace('x="560"', 'x="560"'))
    for i in range(3):
        b.append(f'  <rect x="{600+i*64}" y="197" width="48" height="12" rx="6" fill="{SLATE2}"/>')
    b.append(f'  <rect x="180" y="250" width="640" height="120" rx="12" fill="{BRAND2}" opacity=".9"/>')
    b.append(f'  <rect x="210" y="280" width="300" height="22" rx="11" fill="{INK}"/>')
    b.append(f'  <rect x="210" y="318" width="200" height="14" rx="7" fill="{INK}" opacity=".5"/>')
    for i in range(3):
        x = 180 + i * 220
        b.append(f'  <rect x="{x}" y="390" width="200" height="140" rx="12" fill="{INK3}" stroke="#ffffff" stroke-opacity=".06"/>')
        b.append(f'  <rect x="{x+20}" y="410" width="40" height="40" rx="10" fill="{[GREEN, BRAND, "#38bdf8"][i]}"/>')
        b.append(f'  <rect x="{x+20}" y="466" width="140" height="12" rx="6" fill="{SLATE}"/>')
        b.append(f'  <rect x="{x+20}" y="490" width="110" height="10" rx="5" fill="{SLATE2}"/>')
    # Composant détaché (mise en avant)
    b.append(f"""  <g filter="url(#shadow)" transform="rotate(-6 1000 300)">
    <rect x="880" y="200" width="240" height="190" rx="18" fill="{CREAM}" stroke="{BRAND}" stroke-width="4" stroke-dasharray="14 10"/>
    <rect x="910" y="230" width="56" height="56" rx="14" fill="{BRAND}"/>
    <rect x="910" y="306" width="170" height="14" rx="7" fill="{INK}"/>
    <rect x="910" y="334" width="120" height="12" rx="6" fill="{SLATE2}"/>
  </g>""")
    b.append(f'  <text x="1000" y="470" text-anchor="middle" font-family="monospace" font-size="40" font-weight="700" fill="{BRAND}">&lt;Card /&gt;</text>')
    # Points de rupture responsive
    b.append(f"""  <g fill="none" stroke="{SLATE}" stroke-width="4" opacity=".8">
    <rect x="930" y="510" width="34" height="56" rx="6"/><rect x="984" y="500" width="54" height="66" rx="6"/><rect x="1058" y="490" width="80" height="76" rx="6"/>
  </g>""")
    return frame("Formation front-end moderne avec React et Tailwind CSS", "\n".join(b))


# --- 4. Rust & Axum : engrenages, terminal et requêtes API ---------------------
def gear(cx, cy, r, teeth, color, hole=INK):
    import math
    pts = []
    for i in range(teeth * 2):
        a = math.pi * i / teeth
        rr = r if i % 2 == 0 else r * 0.82
        a1, a2 = a - math.pi / teeth / 2.4, a + math.pi / teeth / 2.4
        pts += [(cx + rr * math.cos(a1), cy + rr * math.sin(a1)), (cx + rr * math.cos(a2), cy + rr * math.sin(a2))]
    d = "M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in pts) + "Z"
    return f'<path d="{d}" fill="{color}"/><circle cx="{cx}" cy="{cy}" r="{r*0.35:.0f}" fill="{hole}"/>'


def rust_backend():
    b = [window(140, 150, 560, 380, fill="#0a0f1d")]
    term = [
        ("$ ", "#34d399", "cargo run --release"),
        ("", SLATE2, "   Compiling api v1.0.0"),
        ("", SLATE2, "    Finished release in 9.2s"),
        ("", SLATE, "API à l'écoute sur :8088"),
        ("", SLATE, ""),
        ("GET  ", "#38bdf8", "/api/formations   200  1 ms"),
        ("POST ", BRAND, "/api/contact      201  2 ms"),
        ("GET  ", "#38bdf8", "/api/health       200  0 ms"),
    ]
    for i, (pre, col, txt) in enumerate(term):
        y = 230 + i * 34
        b.append(f'  <text x="172" y="{y}" font-family="Consolas, monospace" font-size="22"><tspan fill="{col}">{pre}</tspan><tspan fill="{SLATE if pre else col}">{txt}</tspan></text>')
    b.append(f'  <rect x="172" y="{230+8*34-18}" width="13" height="24" fill="{BRAND}"/>')
    # Engrenages
    b.append(f'  <g filter="url(#shadow)">{gear(930, 270, 120, 12, BRAND2)}{gear(1070, 440, 80, 9, SLATE)}{gear(860, 470, 56, 8, GREEN)}</g>')
    # Bouclier de sûreté
    b.append(f"""  <g filter="url(#shadow)" transform="translate(890 220)">
    <path d="M40 0l40 14v32c0 26-18 44-40 54C18 90 0 72 0 46V14z" fill="{CREAM}"/>
    <path d="M22 50l13 13 25-27" fill="none" stroke="{GREEN}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
  </g>""")
    return frame("Formation back-end performant avec Rust et Axum", "\n".join(b), accent=BRAND2)


# --- 5. Maintenance PC : tour ouverte, carte mère, outils ----------------------
def maintenance_pc():
    b = []
    # Tour
    b.append(f"""  <g filter="url(#shadow)">
    <rect x="360" y="110" width="330" height="460" rx="22" fill="{INK3}"/>
    <rect x="385" y="135" width="280" height="410" rx="12" fill="#0a0f1d"/>
  </g>""")
    # Carte mère
    b.append(f'  <rect x="405" y="155" width="240" height="250" rx="8" fill="#0f5132"/>')
    b.append(f'  <rect x="470" y="190" width="90" height="90" rx="6" fill="{SLATE}"/><rect x="490" y="210" width="50" height="50" rx="4" fill="{SLATE2}"/>')
    for i in range(4):
        b.append(f'  <rect x="{585+i*12}" y="175" width="7" height="150" rx="2" fill="{BRAND}"/>')
    b.append(f'  <rect x="420" y="330" width="150" height="16" rx="3" fill="{INK}"/><rect x="420" y="360" width="150" height="16" rx="3" fill="{INK}"/>')
    for x in range(420, 640, 22):
        b.append(f'  <circle cx="{x}" cy="395" r="4" fill="{YELLOW}" opacity=".7"/>')
    # Alimentation + ventilateur
    b.append(f'  <rect x="405" y="425" width="240" height="100" rx="8" fill="{INK3}"/>')
    b.append(f'  <circle cx="470" cy="475" r="38" fill="#0a0f1d" stroke="{SLATE2}" stroke-width="4"/>')
    for a in range(0, 360, 60):
        b.append(f'  <path d="M470 475l0-32a14 14 0 0 1 14 18z" fill="{SLATE2}" transform="rotate({a} 470 475)"/>')
    b.append(f'  <circle cx="600" cy="460" r="7" fill="{GREEN}"/><rect x="560" y="490" width="60" height="10" rx="5" fill="{SLATE2}"/>')
    # Tournevis
    b.append(f"""  <g filter="url(#shadow)" transform="rotate(35 860 330)">
    <rect x="845" y="140" width="34" height="130" rx="14" fill="{BRAND}"/>
    <rect x="852" y="160" width="6" height="90" rx="3" fill="{BRAND2}"/><rect x="866" y="160" width="6" height="90" rx="3" fill="{BRAND2}"/>
    <rect x="855" y="270" width="14" height="170" fill="{SLATE}"/>
    <path d="M855 440h14l-3 26h-8z" fill="{SLATE2}"/>
  </g>""")
    # Diagnostic : bulle avec coche
    b.append(f"""  <g filter="url(#shadow)">
    <rect x="800" y="420" width="250" height="120" rx="20" fill="{CREAM}"/>
    <circle cx="855" cy="480" r="30" fill="{GREEN}"/>
    <path d="M840 480l11 11 20-22" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="900" y="462" width="120" height="14" rx="7" fill="{INK}"/><rect x="900" y="488" width="80" height="12" rx="6" fill="{SLATE2}"/>
  </g>""")
    # Barrette RAM flottante
    b.append(f"""  <g filter="url(#shadow)" transform="rotate(-12 220 300)">
    <rect x="130" y="270" width="200" height="56" rx="6" fill="#0f5132"/>
    {''.join(f'<rect x="{145+i*30}" y="282" width="20" height="26" rx="2" fill="{INK}"/>' for i in range(6))}
    {''.join(f'<rect x="{138+i*12}" y="318" width="6" height="8" fill="{YELLOW}"/>' for i in range(16))}
  </g>""")
    return frame("Formation maintenance et réparation de PC", "\n".join(b))


# --- 6. Maintenance d'imprimantes : multifonction ouverte, cartouches, outils ---
def maintenance_imprimantes():
    b = []
    # Feuille qui sort (derrière l'imprimante)
    b.append(f"""  <g filter="url(#shadow)">
    <rect x="450" y="110" width="300" height="200" rx="6" fill="#fff"/>
    <rect x="480" y="140" width="140" height="14" rx="5" fill="{INK}"/>
  </g>""")
    b.append(lines(480, 172, [240, 220, 236, 180], color=SLATE, gap=22, h=8))
    # Corps de l'imprimante
    b.append(f"""  <g filter="url(#shadow)">
    <rect x="330" y="240" width="540" height="230" rx="26" fill="{SLATE}"/>
    <rect x="330" y="240" width="540" height="70" rx="26" fill="#e2e8f0"/>
    <rect x="360" y="330" width="330" height="110" rx="12" fill="{INK3}"/>
    <rect x="720" y="330" width="120" height="70" rx="10" fill="{INK}"/>
    <rect x="732" y="342" width="96" height="46" rx="6" fill="{GREEN}" opacity=".85"/>
    <circle cx="745" cy="420" r="9" fill="{BRAND}"/><circle cx="775" cy="420" r="9" fill="{SLATE2}"/><circle cx="805" cy="420" r="9" fill="{SLATE2}"/>
    <rect x="380" y="470" width="440" height="40" rx="8" fill="{SLATE2}"/>
    <rect x="400" y="478" width="400" height="10" rx="5" fill="#fff" opacity=".9"/>
  </g>""")
    # Chariot et cartouches visibles dans l'ouverture
    colors = ["#06b6d4", "#d946ef", YELLOW, INK]
    for i, col in enumerate(colors):
        b.append(f'  <rect x="{385+i*52}" y="350" width="40" height="70" rx="6" fill="{col}" stroke="#fff" stroke-opacity=".25"/>')
    b.append(f'  <rect x="380" y="425" width="300" height="6" rx="3" fill="{SLATE2}"/>')
    # Cartouche détachée
    b.append(f"""  <g filter="url(#shadow)" transform="rotate(14 980 250)">
    <rect x="930" y="170" width="100" height="150" rx="14" fill="#d946ef"/>
    <rect x="945" y="190" width="70" height="40" rx="6" fill="#fff" opacity=".85"/>
    <rect x="955" y="300" width="50" height="30" rx="4" fill="{INK3}"/>
  </g>""")
    # Clé et tournevis croisés
    b.append(f"""  <g filter="url(#shadow)" transform="translate(160 330)">
    <circle cx="70" cy="70" r="82" fill="{BRAND}"/>
    <g transform="rotate(45 70 70)">
      <rect x="62" y="10" width="16" height="120" rx="6" fill="{INK}"/>
      <path d="M50 10a20 20 0 0 1 40 0v10H78V6H62v14H50z" fill="{INK}"/>
    </g>
    <g transform="rotate(-45 70 70)">
      <rect x="60" y="8" width="20" height="54" rx="8" fill="#fff"/>
      <rect x="66" y="62" width="8" height="64" fill="{SLATE}"/>
    </g>
  </g>""")
    # Pastille « OK » diagnostic
    b.append(f"""  <g filter="url(#shadow)">
    <rect x="900" y="400" width="200" height="96" rx="20" fill="{CREAM}"/>
    <circle cx="948" cy="448" r="26" fill="{GREEN}"/>
    <path d="M935 448l9 9 17-18" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="985" y="432" width="90" height="13" rx="6" fill="{INK}"/><rect x="985" y="455" width="60" height="11" rx="5" fill="{SLATE2}"/>
  </g>""")
    return frame("Formation maintenance et réparation d'imprimantes", "\n".join(b))


IMAGES = {
    "bureautique": bureautique,
    "python-django": python_django,
    "frontend-react": frontend_react,
    "rust-backend": rust_backend,
    "maintenance-pc": maintenance_pc,
    "maintenance-imprimantes": maintenance_imprimantes,
}

if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for slug, fn in IMAGES.items():
        (OUT / f"{slug}.svg").write_text(fn(), encoding="utf-8")
        print("ok", slug)
