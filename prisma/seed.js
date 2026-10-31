const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash("Admin123!", 10);
  const admin = await prisma.user.upsert({
    where: { email: "admin@forgefuel.ge" },
    update: {},
    create: {
      name: "ForgeFuel Admin",
      email: "admin@forgefuel.ge",
      passwordHash: adminPassword,
      role: "ADMIN",
    },
  });

  const customerPassword = await bcrypt.hash("Customer123!", 10);
  await prisma.user.upsert({
    where: { email: "customer@forgefuel.ge" },
    update: {},
    create: {
      name: "Test Customer",
      email: "customer@forgefuel.ge",
      passwordHash: customerPassword,
      role: "CUSTOMER",
    },
  });

  const products = [
    {
      title: "Isolate Whey Protein",
      slug: "isolate-whey-protein",
      description:
        "Ultra-filtered whey protein isolate delivering 27g of fast-absorbing protein per serving with minimal fat and lactose. Built for lean muscle recovery.",
      category: "PROTEIN",
      images: [
        "https://images.unsplash.com/photo-1593095948071-474c5cc2989d?w=1200&q=80",
        "https://images.unsplash.com/photo-1579722820776-5ca8c9306c20?w=1200&q=80",
      ],
      basePrice: "64.99",
      discountPrice: "54.99",
      stockCount: 142,
      isFeatured: true,
      servingSize: "1 scoop (30g)",
      servingsPerContainer: 33,
      activeIngredients: [{ name: "Whey Protein Isolate", amountMg: 27000 }],
      macros: { calories: 120, proteinG: 27, carbsG: 2, fatG: 0.5 },
      usageInstructions:
        "Mix one scoop with 250-300ml of cold water or milk. Consume within 30 minutes post-workout, or between meals to meet daily protein targets.",
      safetyNotes:
        "Contains milk. Not intended for individuals under 18 without medical supervision. Consult a physician before use if pregnant, nursing, or managing a medical condition.",
      variants: [
        { flavor: "Chocolate Peanut Butter", size: "2kg", sku: "WPI-CPB-2KG", priceOffset: "0", stockCount: 60 },
        { flavor: "Vanilla Bean", size: "2kg", sku: "WPI-VAN-2KG", priceOffset: "0", stockCount: 52 },
        { flavor: "Chocolate Peanut Butter", size: "900g", sku: "WPI-CPB-900G", priceOffset: "-22.00", stockCount: 30 },
      ],
    },
    {
      title: "Creapure Creatine Monohydrate",
      slug: "creapure-creatine-monohydrate",
      description:
        "Pure, micronized Creapure creatine monohydrate - the gold-standard, third-party tested creatine for strength, power output, and lean mass gains.",
      category: "CREATINE",
      images: [
        "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=1200&q=80",
      ],
      basePrice: "29.99",
      discountPrice: null,
      stockCount: 8,
      isFeatured: true,
      servingSize: "1 scoop (5g)",
      servingsPerContainer: 100,
      activeIngredients: [{ name: "Creapure Creatine Monohydrate", amountMg: 5000 }],
      macros: { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 },
      usageInstructions:
        "Mix one scoop (5g) daily with water or your post-workout shake. No loading phase required - consistency matters more than timing.",
      safetyNotes:
        "Stay well hydrated while supplementing with creatine. Not recommended for individuals with pre-existing kidney conditions without medical guidance.",
      variants: [
        { flavor: null, size: "500g", sku: "CRE-UNFL-500G", priceOffset: "0", stockCount: 8 },
      ],
    },
    {
      title: "Surge Pre-Workout",
      slug: "surge-pre-workout",
      description:
        "Clinically dosed pre-workout with citrulline malate, beta-alanine, and 300mg caffeine for explosive energy, pumps, and focus without the crash.",
      category: "PRE_WORKOUT",
      images: [
        "https://images.unsplash.com/photo-1579722821273-0f6c1b5d8c82?w=1200&q=80",
      ],
      basePrice: "44.99",
      discountPrice: "39.99",
      stockCount: 0,
      isFeatured: true,
      servingSize: "1 scoop (12g)",
      servingsPerContainer: 25,
      activeIngredients: [
        { name: "Citrulline Malate", amountMg: 6000 },
        { name: "Beta-Alanine", amountMg: 3200 },
        { name: "Caffeine Anhydrous", amountMg: 300 },
      ],
      macros: { calories: 10, proteinG: 0, carbsG: 2, fatG: 0 },
      usageInstructions:
        "Mix one scoop with 250ml water 20-30 minutes before training. Assess tolerance with a half scoop first. Do not exceed 1 serving per day.",
      safetyNotes:
        "High caffeine content (300mg/serving). Not for use by individuals sensitive to stimulants, pregnant or nursing women, or those under 18.",
      variants: [
        { flavor: "Blue Raspberry", size: "300g", sku: "PRE-BRZ-300G", priceOffset: "0", stockCount: 0 },
        { flavor: "Watermelon", size: "300g", sku: "PRE-WTM-300G", priceOffset: "0", stockCount: 0 },
      ],
    },
    {
      title: "Pro Shaker Bottle 700ml",
      slug: "pro-shaker-bottle-700ml",
      description:
        "Leak-proof 700ml shaker with stainless steel whisk ball and storage compartment for pre/post workout supplements.",
      category: "ACCESSORY",
      images: [
        "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=1200&q=80",
      ],
      basePrice: "14.99",
      discountPrice: null,
      stockCount: 220,
      isFeatured: false,
      servingSize: null,
      servingsPerContainer: null,
      activeIngredients: null,
      macros: null,
      usageInstructions: "Hand wash recommended. Top rack dishwasher safe.",
      safetyNotes: "BPA-free materials.",
      variants: [
        { flavor: "Matte Black", size: "700ml", sku: "ACC-SHK-BLK", priceOffset: "0", stockCount: 120 },
        { flavor: "Arctic White", size: "700ml", sku: "ACC-SHK-WHT", priceOffset: "0", stockCount: 100 },
      ],
    },
    {
      title: "BCAA 2:1:1 Recovery",
      slug: "bcaa-211-recovery",
      description:
        "Fast-absorbing branched-chain amino acids in the clinically studied 2:1:1 ratio to reduce muscle breakdown and speed recovery between sessions.",
      category: "BCAA_EAA",
      images: [
        "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=1200&q=80",
      ],
      basePrice: "34.99",
      discountPrice: "29.99",
      stockCount: 45,
      isFeatured: false,
      servingSize: "1 scoop (7g)",
      servingsPerContainer: 30,
      activeIngredients: [
        { name: "L-Leucine", amountMg: 3500 },
        { name: "L-Isoleucine", amountMg: 1750 },
        { name: "L-Valine", amountMg: 1750 },
      ],
      macros: { calories: 5, proteinG: 0, carbsG: 1, fatG: 0 },
      usageInstructions: "Mix one scoop with water during or after training.",
      safetyNotes: "Consult a physician if you have a medical condition.",
      variants: [
        { flavor: "Watermelon Ice", size: "400g", sku: "BCAA-WMI-400G", priceOffset: "0", stockCount: 45 },
      ],
    },
    {
      title: "Mass Gainer XXL",
      slug: "mass-gainer-xxl",
      description:
        "High-calorie mass gainer delivering 50g protein and 250g carbs per serving to support serious size and strength gains.",
      category: "MASS_GAINER",
      images: [
        "https://images.unsplash.com/photo-1626200419199-391ae4be7a41?w=1200&q=80",
      ],
      basePrice: "79.99",
      discountPrice: null,
      stockCount: 18,
      isFeatured: false,
      servingSize: "2 scoops (150g)",
      servingsPerContainer: 20,
      activeIngredients: [{ name: "Whey Protein Concentrate", amountMg: 50000 }],
      macros: { calories: 1250, proteinG: 50, carbsG: 250, fatG: 8 },
      usageInstructions: "Mix 2 scoops with 500-600ml of milk between meals or post-workout.",
      safetyNotes: "Contains milk and soy lecithin.",
      variants: [
        { flavor: "Chocolate Fudge", size: "3kg", sku: "MG-CHF-3KG", priceOffset: "0", stockCount: 18 },
      ],
    },
  ];

  for (const p of products) {
    const { variants, ...productData } = p;
    const product = await prisma.product.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        ...productData,
        variants: { create: variants },
      },
    });
    console.log(`Seeded product: ${product.title}`);
  }

  console.log("Seed complete.");
  console.log(`Admin login: admin@forgefuel.ge / Admin123!`);
  console.log(`Customer login: customer@forgefuel.ge / Customer123!`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
