export const services = [
  {
    path: "/services/breakdown-assistance",
    title: "Breakdown assistance",
    photo: "/images/garage.jpg",
    alt: "Vehicle being repaired in a workshop",
    text: "Get to know how Mechi connects drivers with nearby automotive professionals when a vehicle breaks down.",
  },
  {
    path: "/services/vehicle-servicing",
    title: "Vehicle servicing",
    photo: "/images/service.jpg",
    alt: "Hands working on a vehicle",
    text: "Keep your vehicle details together and explore planned servicing through Mechi.",
  },
  {
    path: "/services/diagnostics",
    title: "Diagnostics",
    photo: "/images/car.jpg",
    alt: "Front of a vehicle",
    text: "Learn how a diagnostic service can help identify warning lights and other vehicle issues.",
  },
] as const;
export const publicPages = {
  "/services": [
    "Automotive services",
    "Explore roadside assistance, servicing and diagnostics. Service delivery is limited to the local pilot.",
  ],
  "/drivers": [
    "Mechi for drivers",
    "Keep your vehicles in one place and learn how to find assistance when you need it.",
  ],
  "/mechanics": [
    "Mechi for mechanics",
    "Create a professional profile, submit your qualifications and follow your verification status. Approved mechanics can manage the services they offer and their availability in the pilot.",
  ],
  "/how-it-works": [
    "How Mechi works",
    "Create an account, choose your workspace and complete your profile. Driver and Mechanic accounts use the same Mechi identity and services.",
  ],
  "/safety": [
    "Safety and verification",
    "Mechi reviews mechanic profiles, qualifications and supporting evidence. Approval is shown in the mechanic workspace. The review process is currently limited to the local pilot.",
  ],
  "/about": [
    "About Mechi",
    "Mechi is an automotive assistance platform for drivers and mechanics. We are testing the platform through a local development pilot.",
  ],
  "/contact": [
    "Contact",
    "Public support contact details will be published when the service opens. Pilot participants can use the contact channel provided during onboarding.",
  ],
  "/help": [
    "Help",
    "Use the same verified email as the mobile app to sign in. If you are new to Mechi, create an account and follow the verification email.",
  ],
  "/privacy": [
    "Privacy",
    "This development preview uses the existing Mechi account system. Use approved pilot accounts and keep documents and credentials private. A public privacy notice will be available before launch.",
  ],
  "/terms": [
    "Terms",
    "Mechi is currently in local development. Public service terms will be published before general availability.",
  ],
} as const;
