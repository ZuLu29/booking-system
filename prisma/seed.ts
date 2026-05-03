import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.room.upsert({
    where: { slug: "sunset-villa" },
    update: {},
    create: {
      name: "Sunset Villa",
      slug: "sunset-villa",
      description:
        "Spacious beachfront villa with a breathtaking view of Puerto Princesa's sunset. Perfect for families and small groups.",
      capacity: 6,
      bedrooms: 2,
      bathrooms: 2,
      pricePerNight: 4500,
      weekendPrice: 5500,
      extraPersonFee: 500,
      maxExtraPersons: 2,
      amenities: ["WiFi", "Air Conditioning", "Private Pool", "Kitchen", "Parking", "Beach Access"],
      photos: [
        "https://images.unsplash.com/photo-1566073771259-6a8506099945",
        "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4",
      ],
      sortOrder: 1,
    },
  });

  await prisma.room.upsert({
    where: { slug: "garden-cottage" },
    update: {},
    create: {
      name: "Garden Cottage",
      slug: "garden-cottage",
      description:
        "Cozy cottage surrounded by lush tropical gardens. Ideal for couples and small families seeking a peaceful retreat.",
      capacity: 4,
      bedrooms: 1,
      bathrooms: 1,
      pricePerNight: 2800,
      weekendPrice: 3500,
      extraPersonFee: 400,
      maxExtraPersons: 2,
      amenities: ["WiFi", "Air Conditioning", "Mini Kitchen", "Parking", "Garden View"],
      photos: [
        "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf",
        "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688",
      ],
      sortOrder: 2,
    },
  });

  await prisma.room.upsert({
    where: { slug: "family-suite" },
    update: {},
    create: {
      name: "Family Suite",
      slug: "family-suite",
      description:
        "Large family-friendly suite with multiple beds, spacious living area, and full kitchen. Sleeps up to 10 guests.",
      capacity: 10,
      bedrooms: 3,
      bathrooms: 2,
      pricePerNight: 6500,
      weekendPrice: 7800,
      extraPersonFee: 500,
      maxExtraPersons: 4,
      amenities: ["WiFi", "Air Conditioning", "Full Kitchen", "Living Room", "Parking", "BBQ Area"],
      photos: [
        "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2",
        "https://images.unsplash.com/photo-1540541338287-41700207dee6",
      ],
      sortOrder: 3,
    },
  });

  console.log("Seeded rooms for Villa El Dantess");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
