// ===================================================
//  THAR PORTAL — PRANK CONFIGURATION
//  Edit this file to customize for your friend!
// ===================================================

const SITE_CONFIG = {

  // --- Friend's Name ---
  friendName: "Dinesh",

  // --- Promo Codes (multi-select coupon system) ---
  promoCodes: {
    "VIP_DINESH": {
      id: "vip_dinesh",
      title: "VIP DINESH",
      description: "Exclusive VIP Owner Offer — Special pricing for Dinesh",
      discount: 200000,
      label: "VIP DINESH OFFER",
      icon: "👑",
      color: "gold"
    },
    "कामराज नगर, सार्वजनिक शौचालयासमोर": {
      id: "kamraj",
      title: "कामराज नगर, सार्वजनिक शौचालयासमोर",
      description: "Special Local Area Offer — Rahat Aasla",
      discount: 1000000,
      label: "कामराज नगर RAHAT OFFER",
      icon: "📍",
      color: "green"
    },
    "VIDYANIKETAN": {
      id: "vidyaniketan",
      title: "जर तुम्ही विद्यानिकेतन कॉमर्स अँड सायन्स कॉलेजमध्ये शिकत असाल तर",
      description: "Exclusive Student Offer — Vidyaniketan Commerce & Science College",
      discount: 1000000,
      label: "VIDYANIKETAN STUDENT OFFER",
      icon: "🎓",
      color: "blue"
    },
    "FREE_CAR_BADBOY": {
      id: "free_car_badboy",
      title: "😈 Dinesh Bad Boy Special",
      description: "Exclusive Bad Boy Offer — You admitted it!",
      discount: 99000,
      label: "BAD BOY FREE CAR OFFER",
      icon: "😈",
      color: "red"
    }
  },

  // --- Car Details ---
  carName: "Dinesh Limited Thar",
  carVariant: "Exclusive Adventure Edition",

  // --- Pricing ---
  basePrice: 2299000,

  // --- Car Image ---
  carHeroImage: "images/thar_hero.png",
  carInteriorImage: "images/thar_hero.png",
  carOffRoadImage: "images/thar_hero.png",

  // --- Easter Egg Photos ---
  easterEggPhotos: [
    "images/dinesh_tree_1.jpg",
    "images/dinesh_topper.jpg",
    "images/dinesh_tree_2.jpg"
  ],

  // --- Delivery Estimate ---
  deliveryWeeks: "6–8",

  // --- Contact (fake dealership) ---
  dealerName: "Mahindra Premium Motors",
  dealerCity: "Mumbai",
  dealerPhone: "+91 98765 43210",
  dealerEmail: "booking@mahindrapremiummotor.in",
};

