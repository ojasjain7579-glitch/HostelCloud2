require("dotenv").config();
const mongoose = require("mongoose");
const Hostel = require("../src/models/Hostel");
const Room = require("../src/models/Room");

const HOSTELS = [
  { name: "Sunrise Student Hostel", type: "coed", description: "Our first hostel on HostelCloud." },
  { name: "Greenview Student Hostel", type: "coed", description: "Our second hostel on HostelCloud." },
];

const TARGET = { single: 15, double: 15, triple: 10, four: 5 };
const CAP = { single: 1, double: 2, triple: 3, four: 4 };
const RENT = { single: 8000, double: 6000, triple: 5000, four: 4000 };
const FAC = {
  single: ["WiFi", "Attached Bathroom", "Study Table", "Cupboard"],
  double: ["WiFi", "Study Table", "Cupboard"],
  triple: ["WiFi", "Cupboard", "Common Bathroom"],
  four: ["WiFi", "Common Bathroom"],
};
const FLOORS = {
  1: { single: 9 },
  2: { single: 6, double: 3 },
  3: { double: 9 },
  4: { double: 3, triple: 6 },
  5: { triple: 4, four: 5 },
};

const PLAN = [];
for (const floor of [1, 2, 3, 4, 5]) {
  let n = 1;
  for (const [type, count] of Object.entries(FLOORS[floor])) {
    for (let i = 0; i < count; i++) PLAN.push({ number: `${floor}0${n++}`, floor, type });
  }
}

(async () => {
  if (!Room.schema.path("hostel")) {
    console.log("Room model has no hostel field yet. Run Stage 1 first (node scripts\\migrateToHostels.js).");
    process.exit(1);
  }
  await mongoose.connect(process.env.MONGO_URI);

  try { await Room.collection.dropIndex("roomNumber_1"); console.log("Dropped old roomNumber index"); } catch (e) {}
  await Room.syncIndexes();

  for (const h of HOSTELS) {
    let hostel = await Hostel.findOne({ name: h.name });
    if (!hostel) hostel = await Hostel.create(h);

    const existing = await Room.find({ hostel: hostel._id });
    const used = new Set(existing.map((r) => String(r.roomNumber)));
    const need = { ...TARGET };
    existing.forEach((r) => { if (need[r.type] > 0) need[r.type]--; });

    const docs = [];
    const make = (number, floor, type) => {
      docs.push({
        hostel: hostel._id, roomNumber: number, floor, type,
        capacity: CAP[type], rent: RENT[type], facilities: FAC[type],
      });
      used.add(number);
      need[type]--;
    };

    for (const s of PLAN) {
      if (used.has(s.number)) continue;
      if (need[s.type] > 0) make(s.number, s.floor, s.type);
    }
    // Any type still short (because an old room already took a planned number) goes to floor 6
    let extra = 1;
    for (const type of Object.keys(need)) {
      while (need[type] > 0) {
        const number = `60${extra++}`;
        if (!used.has(number)) make(number, 6, type);
      }
    }

    if (docs.length) await Room.insertMany(docs);

    const all = await Room.find({ hostel: hostel._id });
    const count = (t) => all.filter((r) => r.type === t).length;
    console.log(`${hostel.name}: added ${docs.length}, total ${all.length} rooms (single ${count("single")}, double ${count("double")}, triple ${count("triple")}, four ${count("four")})`);
  }

  await mongoose.disconnect();
  console.log("Done.");
})();
