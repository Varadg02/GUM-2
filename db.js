import Dexie from 'dexie';

// Initialize the database for the Mandal
const db = new Dexie('MorajGaneshotsavDB');

// Version 3 includes the new 'vendors' table and matches fields for receipts/users
db.version(3).stores({
  users: '++id, username, displayName, role, password',
  buildings: '++id, name',
  flats: '++id, buildingId, flatNumber',
  donors: '++id, name, mobile',
  receipts: '++id, receiptNumber, date, buildingId, donorName, paymentMode, amount, mobileNumber, flatNumber, collectorName',
  expenses: '++id, date, category, amount, note',
  settings: '++id, organizationName, upiId, festivalYear',
  vendors: '++id, name, mobile, service'
});

// Seed mock data if database is empty
db.on('ready', async () => {
  try {
    const settingsCount = await db.settings.count();
    if (settingsCount === 0) {
      // 1. Seed settings
      await db.settings.add({
        organizationName: "Moraj Ganesh Utsav Mandal",
        upiId: "moraj.mandal@oksbi",
        festivalYear: 2026
      });

      // 2. Seed buildings
      const buildingIds = [];
      const bNames = ["A Wing", "B Wing", "C Wing", "D Wing"];
      for (const name of bNames) {
        const id = await db.buildings.add({ name, createdAt: new Date().toISOString() });
        buildingIds.push({ id, name });
      }

      // 3. Seed flats (10 flats per building)
      for (const b of buildingIds) {
        for (let i = 1; i <= 10; i++) {
          const flatNumber = `10${i}`;
          await db.flats.add({
            buildingId: b.id,
            flatNumber: flatNumber,
            createdAt: new Date().toISOString()
          });
        }
      }

      // 4. Seed donors
      const donorList = [
        { name: "Rahul Patil", mobile: "9876543210" },
        { name: "Priya More", mobile: "9823456789" },
        { name: "Ajay Patil", mobile: "9812345678" },
        { name: "Sandeep Jadhav", mobile: "9988776655" },
        { name: "Karan Shinde", mobile: "9766554433" }
      ];
      for (const donor of donorList) {
        await db.donors.add({ ...donor, createdAt: new Date().toISOString() });
      }

      // 5. Seed receipts (Sums to exactly ₹2,25,450, Today's Sum = ₹21,450)
      const aWingId = buildingIds.find(b => b.name === "A Wing")?.id || 1;
      const bWingId = buildingIds.find(b => b.name === "B Wing")?.id || 2;
      const cWingId = buildingIds.find(b => b.name === "C Wing")?.id || 3;
      const dWingId = buildingIds.find(b => b.name === "D Wing")?.id || 4;

      const todayStr = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
      const yesterdayStr = new Date(Date.now() - 86400000).toISOString().split('T')[0]; // YYYY-MM-DD
      const legacyStr = new Date(Date.now() - 5 * 86400000).toISOString().split('T')[0]; // YYYY-MM-DD

      const receiptsList = [
        // Today's receipts (Sum: ₹21,450)
        { receiptNumber: "MGM2026-000001", date: `${todayStr}T10:00:00.000Z`, buildingId: aWingId, flatNumber: "101", donorName: "Rahul Patil", mobileNumber: "9876543210", amount: 1001, paymentMode: "UPI", collectorName: "Amit Joshi", status: "Generated" },
        { receiptNumber: "MGM2026-000002", date: `${todayStr}T10:30:00.000Z`, buildingId: aWingId, flatNumber: "102", donorName: "Priya More", mobileNumber: "9823456789", amount: 501, paymentMode: "Cash", collectorName: "Amit Joshi", status: "Generated" },
        { receiptNumber: "MGM2026-000003", date: `${todayStr}T11:00:00.000Z`, buildingId: bWingId, flatNumber: "201", donorName: "Ajay Patil", mobileNumber: "9812345678", amount: 1501, paymentMode: "UPI", collectorName: "Amit Joshi", status: "Generated" },
        { receiptNumber: "MGM2026-000004", date: `${todayStr}T11:15:00.000Z`, buildingId: bWingId, flatNumber: "202", donorName: "Sandeep Jadhav", mobileNumber: "9988776655", amount: 501, paymentMode: "Cash", collectorName: "Amit Joshi", status: "Generated" },
        { receiptNumber: "MGM2026-000005", date: `${todayStr}T12:00:00.000Z`, buildingId: aWingId, flatNumber: "105", donorName: "Moraj Members Group", mobileNumber: "9800112233", amount: 17946, paymentMode: "UPI", collectorName: "Amit Joshi", status: "Generated" },

        // Past receipts (Sum: ₹2,04,000)
        { receiptNumber: "MGM2026-000006", date: `${yesterdayStr}T09:00:00.000Z`, buildingId: cWingId, flatNumber: "301", donorName: "Karan Shinde", mobileNumber: "9766554433", amount: 2001, paymentMode: "UPI", collectorName: "Amit Joshi", status: "Generated" },
        { receiptNumber: "MGM2026-000007", date: `${legacyStr}T15:00:00.000Z`, buildingId: dWingId, flatNumber: "401", donorName: "Moraj Developers", mobileNumber: "9900990099", amount: 201999, paymentMode: "UPI", collectorName: "Amit Joshi", status: "Generated" }
      ];

      for (const r of receiptsList) {
        await db.receipts.add(r);
      }

      // 6. Seed expenses (Sum: ₹1,08,650)
      const expensesList = [
        { date: legacyStr, category: "Sound System & Stage", amount: 45000, note: "Paid for DJ, lights and main stage decorations Setup" },
        { date: legacyStr, category: "Decorations & Mandap", amount: 50000, note: "Mandal mandap construction and main door decoration" },
        { date: yesterdayStr, category: "Pooja Materials", amount: 8650, note: "Prasad and daily pooja materials for the first 5 days" },
        { date: todayStr, category: "Volunteer Refreshments", amount: 5000, note: "Breakfast and tea for volunteers on duty" }
      ];
      for (const e of expensesList) {
        await db.expenses.add({ ...e, createdAt: new Date().toISOString() });
      }

      // 7. Seed system users
      await db.users.add({ username: "admin", displayName: "Amit Joshi", role: "admin", password: "admin", createdAt: new Date().toISOString() });
      await db.users.add({ username: "volunteer1", displayName: "Rahul K.", role: "volunteer", password: "password", createdAt: new Date().toISOString() });
    }
  } catch (err) {
    console.error("Error during database seeding:", err);
  }
});

export default db;