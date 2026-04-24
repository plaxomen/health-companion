import { db } from "@workspace/db";
import {
  appointments,
  labs,
  prescriptions,
  adherenceLogs,
  pharmacies,
  careTeamProviders,
  emergencyProfiles,
  healthMetrics,
} from "@workspace/db/schema";

async function seed() {
  console.log("Seeding database...");

  await db.delete(adherenceLogs);
  await db.delete(prescriptions);
  await db.delete(appointments);
  await db.delete(labs);
  await db.delete(pharmacies);
  await db.delete(careTeamProviders);
  await db.delete(emergencyProfiles);
  await db.delete(healthMetrics);

  const now = new Date();
  const d = (daysOffset: number) =>
    new Date(now.getTime() + daysOffset * 24 * 60 * 60 * 1000);

  const insertedAppointments = await db
    .insert(appointments)
    .values([
      {
        providerName: "Dr. Sarah Chen",
        specialty: "Primary Care",
        location: "City Medical Center, 123 Main St",
        dateTime: d(7),
        status: "upcoming",
        notes: "Annual physical, bring insurance card",
      },
      {
        providerName: "Dr. James Patel",
        specialty: "Cardiology",
        location: "Heart & Vascular Clinic, 456 Oak Ave",
        dateTime: d(14),
        status: "upcoming",
        notes: "Follow-up on EKG results",
      },
      {
        providerName: "Dr. Emily Torres",
        specialty: "Dermatology",
        location: "Skin Health Partners, 789 Elm St",
        dateTime: d(-30),
        status: "past",
        notes: "Mole mapping complete",
      },
      {
        providerName: "Dr. Michael Kim",
        specialty: "Orthopedics",
        location: "Sports Medicine Clinic, 321 Pine Rd",
        dateTime: d(-60),
        status: "past",
        notes: "Knee MRI reviewed",
      },
      {
        providerName: "Dr. Sarah Chen",
        specialty: "Primary Care",
        location: "City Medical Center, 123 Main St",
        dateTime: d(-5),
        status: "cancelled",
        notes: "Rescheduled due to illness",
      },
    ])
    .returning();

  const insertedLabs = await db
    .insert(labs)
    .values([
      {
        testName: "Complete Blood Count (CBC)",
        orderedBy: "Dr. Sarah Chen",
        orderedDate: d(-10),
        status: "resulted",
        resultValue: "Normal",
        resultUnit: null,
        referenceRange: "See report",
        resultedDate: d(-7),
        notes: "All values within normal range",
      },
      {
        testName: "HbA1c",
        orderedBy: "Dr. James Patel",
        orderedDate: d(-15),
        status: "resulted",
        resultValue: "5.8",
        resultUnit: "%",
        referenceRange: "< 5.7",
        resultedDate: d(-12),
        notes: "Slightly elevated, recommend dietary changes",
      },
      {
        testName: "Lipid Panel",
        orderedBy: "Dr. Sarah Chen",
        orderedDate: d(-3),
        status: "pending",
        resultValue: null,
        resultUnit: null,
        referenceRange: null,
        resultedDate: null,
        notes: "Fasting required",
      },
      {
        testName: "Thyroid Stimulating Hormone (TSH)",
        orderedBy: "Dr. Sarah Chen",
        orderedDate: d(-2),
        status: "pending",
        resultValue: null,
        resultUnit: null,
        referenceRange: null,
        resultedDate: null,
        notes: null,
      },
      {
        testName: "Urinalysis",
        orderedBy: "Dr. Emily Torres",
        orderedDate: d(-45),
        status: "reviewed",
        resultValue: "Normal",
        resultUnit: null,
        referenceRange: "Negative",
        resultedDate: d(-42),
        notes: "No abnormalities detected",
      },
    ])
    .returning();

  const insertedPrescriptions = await db
    .insert(prescriptions)
    .values([
      {
        medicationName: "Lisinopril",
        dosage: "10mg",
        frequency: "Once daily",
        prescriber: "Dr. James Patel",
        startDate: d(-90),
        endDate: null,
        status: "active",
        refillsRemaining: 3,
        reminderTimes: ["08:00"],
        lastRefillRequestedAt: d(-30),
      },
      {
        medicationName: "Metformin",
        dosage: "500mg",
        frequency: "Twice daily",
        prescriber: "Dr. Sarah Chen",
        startDate: d(-60),
        endDate: null,
        status: "active",
        refillsRemaining: 5,
        reminderTimes: ["08:00", "20:00"],
        lastRefillRequestedAt: null,
      },
      {
        medicationName: "Atorvastatin",
        dosage: "20mg",
        frequency: "Once daily at bedtime",
        prescriber: "Dr. James Patel",
        startDate: d(-120),
        endDate: null,
        status: "active",
        refillsRemaining: 2,
        reminderTimes: ["21:00"],
        lastRefillRequestedAt: d(-15),
      },
      {
        medicationName: "Amoxicillin",
        dosage: "500mg",
        frequency: "Three times daily",
        prescriber: "Dr. Sarah Chen",
        startDate: d(-180),
        endDate: d(-170),
        status: "past",
        refillsRemaining: 0,
        reminderTimes: [],
        lastRefillRequestedAt: null,
      },
    ])
    .returning();

  const activePrescriptions = insertedPrescriptions.filter(
    (p) => p.status === "active",
  );

  const adherenceEntries = [];
  for (const rx of activePrescriptions) {
    for (let day = -7; day <= 0; day++) {
      for (const time of rx.reminderTimes as string[]) {
        const scheduledDate = d(day);
        const wasTaken = Math.random() > 0.15;
        adherenceEntries.push({
          prescriptionId: rx.id,
          scheduledDate,
          scheduledTime: time,
          takenAt: wasTaken ? new Date(scheduledDate.getTime() + 30 * 60 * 1000) : null,
          skipped: !wasTaken,
        });
      }
    }
  }
  if (adherenceEntries.length > 0) {
    await db.insert(adherenceLogs).values(adherenceEntries);
  }

  await db.insert(pharmacies).values([
    {
      name: "CVS Pharmacy",
      address: "100 Broadway",
      city: "New York",
      state: "NY",
      zip: "10001",
      phone: "(212) 555-0101",
      hours: "Mon-Sun 8am-10pm",
      latitude: 40.7128,
      longitude: -74.006,
      acceptsInsurance: true,
    },
    {
      name: "Walgreens",
      address: "250 Lexington Ave",
      city: "New York",
      state: "NY",
      zip: "10016",
      phone: "(212) 555-0202",
      hours: "24 hours",
      latitude: 40.7489,
      longitude: -73.9776,
      acceptsInsurance: true,
    },
    {
      name: "Rite Aid",
      address: "500 8th Ave",
      city: "New York",
      state: "NY",
      zip: "10018",
      phone: "(212) 555-0303",
      hours: "Mon-Fri 8am-9pm, Sat-Sun 9am-7pm",
      latitude: 40.7536,
      longitude: -73.9945,
      acceptsInsurance: true,
    },
    {
      name: "Duane Reade",
      address: "1440 Broadway",
      city: "New York",
      state: "NY",
      zip: "10036",
      phone: "(212) 555-0404",
      hours: "Mon-Sun 7am-11pm",
      latitude: 40.7559,
      longitude: -73.9871,
      acceptsInsurance: false,
    },
    {
      name: "Costco Pharmacy",
      address: "517 E 117th St",
      city: "New York",
      state: "NY",
      zip: "10035",
      phone: "(212) 555-0505",
      hours: "Mon-Fri 10am-8:30pm, Sat 9:30am-6pm, Sun 10am-6pm",
      latitude: 40.7943,
      longitude: -73.9337,
      acceptsInsurance: true,
    },
  ]);

  await db.insert(careTeamProviders).values([
    {
      name: "Dr. Sarah Chen",
      specialty: "Primary Care Physician",
      clinicName: "City Medical Center",
      phone: "(212) 555-1001",
      fax: "(212) 555-1002",
      address: "123 Main St",
      city: "New York",
      state: "NY",
      zip: "10001",
      acceptingPatients: true,
      notes: "Primary care physician, see annually",
    },
    {
      name: "Dr. James Patel",
      specialty: "Cardiologist",
      clinicName: "Heart & Vascular Clinic",
      phone: "(212) 555-2001",
      fax: "(212) 555-2002",
      address: "456 Oak Ave",
      city: "New York",
      state: "NY",
      zip: "10002",
      acceptingPatients: true,
      notes: "Referred by Dr. Chen for hypertension management",
    },
    {
      name: "Dr. Emily Torres",
      specialty: "Dermatologist",
      clinicName: "Skin Health Partners",
      phone: "(212) 555-3001",
      fax: null,
      address: "789 Elm St",
      city: "New York",
      state: "NY",
      zip: "10003",
      acceptingPatients: false,
      notes: "Annual mole mapping",
    },
    {
      name: "Dr. Michael Kim",
      specialty: "Orthopedic Surgeon",
      clinicName: "Sports Medicine Clinic",
      phone: "(212) 555-4001",
      fax: "(212) 555-4002",
      address: "321 Pine Rd",
      city: "New York",
      state: "NY",
      zip: "10004",
      acceptingPatients: true,
      notes: "Knee specialist",
    },
  ]);

  await db.insert(emergencyProfiles).values([
    {
      bloodType: "O+",
      allergies: ["Penicillin", "Sulfa drugs", "Latex"],
      currentConditions: ["Hypertension", "Type 2 Diabetes", "Hyperlipidemia"],
      emergencyContacts: [
        { name: "Jane Doe", relationship: "Spouse", phone: "(212) 555-9001" },
        {
          name: "Robert Doe",
          relationship: "Parent",
          phone: "(212) 555-9002",
        },
      ],
      insuranceMemberId: "MED123456789",
      insuranceGroupId: "GRP987654",
      insuranceProvider: "Blue Cross Blue Shield",
      updatedAt: now,
    },
  ]);

  for (let day = -30; day <= 0; day++) {
    const date = d(day);
    const bpVariation = Math.random() * 10 - 5;
    await db.insert(healthMetrics).values([
      {
        type: "blood_pressure",
        value: 120 + bpVariation,
        value2: 80 + bpVariation * 0.5,
        unit: "mmHg",
        recordedAt: date,
        notes: null,
      },
      {
        type: "weight",
        value: 175 + Math.random() * 3 - 1.5,
        value2: null,
        unit: "lbs",
        recordedAt: date,
        notes: null,
      },
    ]);
  }

  for (let day = -30; day <= 0; day += 3) {
    const date = d(day);
    await db.insert(healthMetrics).values([
      {
        type: "blood_sugar",
        value: 95 + Math.random() * 20,
        value2: null,
        unit: "mg/dL",
        recordedAt: date,
        notes: null,
      },
      {
        type: "heart_rate",
        value: 65 + Math.random() * 20,
        value2: null,
        unit: "bpm",
        recordedAt: date,
        notes: null,
      },
    ]);
  }

  console.log("Seeding complete!");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
