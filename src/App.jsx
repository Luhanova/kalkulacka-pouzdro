import { useMemo, useState } from "react";
import "./App.css";
import diagram from "./assets/pouzdro-1k.png";

// povolené hodnoty
const TOLERANCE = 3; // mm
const HEIGHT_STD = [2020, 2150];
const WIDTH_STD = [660, 760, 860, 960, 1060, 1160];

function parseNumber(value) {
  if (value === "") return null;
  const n = Number(String(value).replace(",", "."));
  return Number.isNaN(n) ? null : n;
}

export default function App() {
  const format = (v, digits = 1) => {
    if (v === null || v === undefined || Number.isNaN(v)) return "—";
    if (typeof v === "number") return v.toFixed(digits);
    const n = parseNumber(String(v));
    if (n === null) return "—";
    return n.toFixed(digits);
  };

  // 1) A/B/C/D + šířka pouzdra
  const [widthPocket, setWidthPocket] = useState("");
  const [sideA, setSideA] = useState("");
  const [sideB, setSideB] = useState("");
  const [sideC, setSideC] = useState("");
  const [sideD, setSideD] = useState("");

  // 2) výška / šířka SO po zabudování
  const [openingHeight, setOpeningHeight] = useState("");
  const [openingWidth, setOpeningWidth] = useState("");

  // 3) typ dveří + tloušťka příčky
  const [doorType, setDoorType] = useState("");
  const [wallThickness, setWallThickness] = useState("");

  // kontrola dělení A/B/C/D
  const division = useMemo(() => {
    const w = parseNumber(widthPocket);
    const a = parseNumber(sideA);
    const b = parseNumber(sideB);
    const c = parseNumber(sideC);
    const d = parseNumber(sideD);

    const valid =
      w !== null && a !== null && b !== null && c !== null && d !== null;

    if (!valid) {
      return {
        valid: false,
        expectedC: null,
        expectedD: null,
        diffAC: null,
        diffBD: null,
        a,
        b,
        c,
        d,
        w,
      };
    }

    const half = w / 2;
    const expectedC = half + a;
    const expectedD = half + b;
    const diffAC = expectedC - c;
    const diffBD = expectedD - d;

    return { valid, expectedC, expectedD, diffAC, diffBD, a, b, c, d, w };
  }, [widthPocket, sideA, sideB, sideC, sideD]);

  // kontrola výšky/šířky SO (ATYP)
  const heightNum = parseNumber(openingHeight);
  const widthNum = parseNumber(openingWidth);

  const heightFilled = openingHeight !== "";
  const widthFilled = openingWidth !== "";

  const heightIsStd = heightFilled && HEIGHT_STD.includes(heightNum ?? NaN);
  const widthIsStd = widthFilled && WIDTH_STD.includes(widthNum ?? NaN);

  const heightWarning =
    heightFilled && !heightIsStd
      ? "Výška stavebního otvoru je atypická (není 2020 ani 2150 mm)."
      : "";

  const widthWarning =
    widthFilled && !widthIsStd
      ? "Šířka stavebního otvoru je atypická (není 660/760/860/960/1060/1160 mm)."
      : "";

  const atypHeightText = !heightFilled
    ? ""
    : heightIsStd
    ? "—"
    : "ATYP";

  const atypWidthText = !widthFilled ? "" : widthIsStd ? "—" : "ATYP";

  // povinné údaje typ dveří + tloušťka stěny
  const requiredMissing =
    doorType.trim() === "" || wallThickness.trim() === "";

  // 4) kontrola celkové šířky příčky
  const thicknessCheck = useMemo(() => {
    const wall = parseNumber(wallThickness);
    const { valid: divValid, a, b, c, d, w } = division;

    if (wall === null || !divValid) {
      return {
        valid: false,
        sumDC: null,
        sumABW: null,
        wall,
        diff1: null,
        diff2: null,
        ok: false,
      };
    }

    const sumDC = d + c;
    const sumABW = a + b + w;
    const diff1 = sumDC - wall;
    const diff2 = sumABW - wall;
    const ok =
      Math.abs(diff1) <= TOLERANCE && Math.abs(diff2) <= TOLERANCE;

    return { valid: true, sumDC, sumABW, wall, diff1, diff2, ok };
  }, [division, wallThickness]);

  const withinTol =
    division.valid &&
    Math.abs(division.diffAC ?? Infinity) <= TOLERANCE &&
    Math.abs(division.diffBD ?? Infinity) <= TOLERANCE;

  return (
    <div className="page">
      <div className="card">
        <h1>Zaměřovací protokol – pouzdro (1 křídlé)</h1>
        <p className="muted">
          Aplikace kontroluje, zda rozměry odpovídají vzorcům v protokolu.
          Povolená odchylka: ±{TOLERANCE} mm.
        </p>

               {/* obrázek protokolu + živá tabulka přímo na něm */}
        <div className="diagram-wrapper">
          <img
            src={diagram}
            alt="Zaměřovací protokol – jednokřídlé obložkové pouzdro"
            className="diagram"
          />

          <div className="protocol-overlay">
            <table className="protocol-table">
              <tbody>
                {/* Stavební otvor – výška */}
                <tr>
                  <th>
                    Stavební otvor-výška
                    <br />
                    <span className="small">(po zazdění)</span>
                  </th>
                  <td className="value-cell">
                    {format(openingHeight, 0)}
                  </td>
                  <td className="unit-cell">mm</td>
                </tr>
                <tr>
                  <th>ATYP:</th>
                  <td className="value-cell">{atypHeightText}</td>
                  <td className="unit-cell"></td>
                </tr>

                {/* Stavební otvor – šířka */}
                <tr>
                  <th>
                    Stavební otvor-šířka
                    <br />
                    <span className="small">(po zazdění)</span>
                  </th>
                  <td className="value-cell">
                    {format(openingWidth, 0)}
                  </td>
                  <td className="unit-cell">mm</td>
                </tr>
                <tr>
                  <th>ATYP:</th>
                  <td className="value-cell">{atypWidthText}</td>
                  <td className="unit-cell"></td>
                </tr>

                {/* Síla stěny A/B */}
                <tr>
                  <th>Síla stěny: A / B</th>
                  <td className="value-cell">
                    {format(sideA, 0)} / {format(sideB, 0)}
                  </td>
                  <td className="unit-cell">mm</td>
                </tr>

                {/* Síla stěny D/C */}
                <tr>
                  <th>Síla stěny: D / C</th>
                  <td className="value-cell">
                    {format(sideD, 0)} / {format(sideC, 0)}
                  </td>
                  <td className="unit-cell">mm</td>
                </tr>

                {/* Šířka pouzdra uvnitř */}
                <tr>
                  <th>Šířka pouzdra uvnitř</th>
                  <td className="value-cell">
                    {format(widthPocket, 0)}
                  </td>
                  <td className="unit-cell">mm</td>
                </tr>

                {/* Celková šířka příčky – hvězdička */}
                <tr>
                  <th>
                    Celková šířka příčky
                    <span style={{ color: "#b42318" }}> ★</span>
                  </th>
                  <td className="value-cell">
                    {format(wallThickness, 0)}
                  </td>
                  <td className="unit-cell">mm</td>
                </tr>

                {/* Typ dveří */}
                <tr>
                  <th>Typ dveří (modelová řada a číslo)</th>
                  <td className="value-cell">
                    {doorType.trim() === "" ? "—" : doorType}
                  </td>
                  <td className="unit-cell"></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>


        {/* BLOK 1 – dělení šířky zdi */}
        <h2>1) Kontrola dělení šířky zdi (A, B, C, D)</h2>

        <div className="grid">
          <div>
            <label>Šířka pouzdra (uvnitř) [mm]</label>
            <input
              value={widthPocket}
              onChange={(e) => setWidthPocket(e.target.value)}
              placeholder="např. 500"
            />
          </div>

          <div>
            <label>Strana A [mm]</label>
            <input
              value={sideA}
              onChange={(e) => setSideA(e.target.value)}
            />
          </div>

          <div>
            <label>Strana B [mm]</label>
            <input
              value={sideB}
              onChange={(e) => setSideB(e.target.value)}
            />
          </div>

          <div>
            <label>Strana C [mm]</label>
            <input
              value={sideC}
              onChange={(e) => setSideC(e.target.value)}
            />
          </div>

          <div>
            <label>Strana D [mm]</label>
            <input
              value={sideD}
              onChange={(e) => setSideD(e.target.value)}
            />
          </div>
        </div>

        <h3>Výsledek dělení</h3>
        {!division.valid && (
          <p className="warn">
            Pro kontrolu dělení zadej prosím šířku pouzdra a všechny strany A, B,
            C, D.
          </p>
        )}

        {division.valid && (
          <div className="result">
            <table className="check-table">
              <thead>
                <tr>
                  <th>Kontrola</th>
                  <th>Výpočet</th>
                  <th>Naměřeno</th>
                  <th>Rozdíl</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>A → C</td>
                  <td>{division.expectedC.toFixed(1)} mm</td>
                  <td>{parseNumber(sideC)} mm</td>
                  <td>{division.diffAC.toFixed(1)} mm</td>
                </tr>
                <tr>
                  <td>B → D</td>
                  <td>{division.expectedD.toFixed(1)} mm</td>
                  <td>{parseNumber(sideD)} mm</td>
                  <td>{division.diffBD.toFixed(1)} mm</td>
                </tr>
              </tbody>
            </table>

            <p className={withinTol ? "ok" : "warn"}>
              {withinTol
                ? "Dělení šířky zdi je v toleranci."
                : "Některý z rozdílů A/C nebo B/D je mimo toleranci!"}
            </p>
          </div>
        )}

        {/* BLOK 2 – Stavební otvor po zabudování */}
        <h2>2) Stavební otvor po zabudování pouzdra</h2>

        <div className="grid">
          <div>
            <label>Výška stavebního otvoru [mm]</label>
            <input
              value={openingHeight}
              onChange={(e) => setOpeningHeight(e.target.value)}
              placeholder="2020 nebo 2150"
            />
          </div>
          <div>
            <label>Šířka stavebního otvoru [mm]</label>
            <input
              value={openingWidth}
              onChange={(e) => setOpeningWidth(e.target.value)}
              placeholder="660 / 760 / 860 / 960 / 1060 / 1160"
            />
          </div>
        </div>

        {heightWarning && <p className="warn">{heightWarning}</p>}
        {widthWarning && <p className="warn">{widthWarning}</p>}

        {/* BLOK 3 – povinné údaje */}
        <h2>3) Další povinné údaje</h2>

        <div className="grid">
          <div>
            <label>Typ dveří (model, řada, číslo)</label>
            <input
              value={doorType}
              onChange={(e) => setDoorType(e.target.value)}
              placeholder="např. ELEGANT 3/60"
            />
          </div>
          <div>
            <label>Tloušťka stěny / příčky [mm]</label>
            <input
              value={wallThickness}
              onChange={(e) => setWallThickness(e.target.value)}
              placeholder="např. 125"
            />
          </div>
        </div>

        {requiredMissing && (
          <p className="warn">
            Pro kompletní protokol vyplň prosím také{" "}
            <strong>Typ dveří</strong> a <strong>Tloušťku stěny</strong>.
          </p>
        )}

        {/* BLOK 4 – kontrola celkové šířky příčky */}
        <h2>4) Kontrola celkové tloušťky příčky *</h2>
        <p className="muted">
          * součet D + C = součet A + B + šířka pouzdra = tloušťka příčky
        </p>

        {!thicknessCheck.valid && (
          <p className="warn">
            Pro tuto kontrolu musí být správně vyplněny A, B, C, D, šířka
            pouzdra a tloušťka stěny.
          </p>
        )}

        {thicknessCheck.valid && (
          <div className="result">
            <table className="check-table">
              <thead>
                <tr>
                  <th>Výpočet</th>
                  <th>Hodnota [mm]</th>
                  <th>Rozdíl oproti tloušťce stěny</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>D + C</td>
                  <td>{thicknessCheck.sumDC.toFixed(1)}</td>
                  <td>{thicknessCheck.diff1.toFixed(1)}</td>
                </tr>
                <tr>
                  <td>A + B + šířka pouzdra</td>
                  <td>{thicknessCheck.sumABW.toFixed(1)}</td>
                  <td>{thicknessCheck.diff2.toFixed(1)}</td>
                </tr>
                <tr>
                  <td>Tloušťka stěny zadaná</td>
                  <td>{thicknessCheck.wall?.toFixed(1)}</td>
                  <td>–</td>
                </tr>
              </tbody>
            </table>

            <p className={thicknessCheck.ok ? "ok" : "warn"}>
              {thicknessCheck.ok
                ? "Celková šířka příčky odpovídá (vše je v toleranci)."
                : "Celková šířka příčky neodpovídá – hodnoty D+C a A+B+šířka pouzdra se liší od zadané tloušťky!"}
            </p>
          </div>
        )}

       

        {/* Tlačítko pro tisk / PDF */}
        <div style={{ marginTop: "20px", textAlign: "center" }}>
          <button
            onClick={() => window.print()}
            className="print-btn"
          >
            Exportovat jako PDF / Tisk
          </button>
        </div>
      </div>
    </div>
  );
}
