const fs = require("fs");
const PRO = "src\\components\\charts\\Pro.jsx", WB = "src\\components\\warden\\WardenBanner.jsx", HT = "index.html", CS = "src\\index.css";
const NEWF = "'Source Sans 3','Source Sans Pro',system-ui,sans-serif";
for (const f of [PRO, WB]) {
  let t = fs.readFileSync(f, "utf8");
  t = t.split("Plus+Jakarta+Sans:wght@400;500;600;700;800").join("Source+Sans+3:wght@400;600;700;800");
  t = t.split("'Plus Jakarta Sans','Inter',system-ui,sans-serif").join(NEWF);
  t = t.split("'Plus Jakarta Sans','Inter',sans-serif").join(NEWF);
  t = t.split("'Plus Jakarta Sans'").join("'Source Sans 3'");
  fs.writeFileSync(f, t, "utf8");
  console.log("font set: " + f);
}
let h = fs.readFileSync(HT, "utf8");
if (h.includes("Source+Sans+3")) console.log("index.html: font link pehle se hai");
else if (h.split("</head>").length - 1 !== 1) { console.log("ABORT: </head> anchor nahi mila"); process.exit(1); }
else { h = h.replace("</head>", () => '<link href="https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@400;600;700;800&display=swap" rel="stylesheet" />\n</head>'); fs.writeFileSync(HT, h, "utf8"); console.log("index.html: font link joda"); }
let c = fs.readFileSync(CS, "utf8");
if (c.includes("HC-FONT")) console.log("index.css: pehle se hai");
else { c += "\n/* HC-FONT: Source Sans 3 for normal app text */\nbody, button, input, select, textarea { font-family: 'Source Sans 3', 'Source Sans Pro', 'Inter', system-ui, sans-serif; }\n"; fs.writeFileSync(CS, c, "utf8"); console.log("index.css: font rule joda"); }
