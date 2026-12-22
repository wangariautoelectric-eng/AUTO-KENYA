export type Product = {
  id: number; name: string; category: string; vehicle: string; price: number;
  shop: string; location: string; condition: string; image: string; featured?: boolean;
};

export const categories = [
  { name: "Electrical", icon: "⚡", detail: "Alternators, coils, sensors" },
  { name: "Engine parts", icon: "⚙️", detail: "Pistons, pumps, gaskets" },
  { name: "Body parts", icon: "🚘", detail: "Mirrors, lights, panels" },
  { name: "Suspension", icon: "🛞", detail: "Shocks, joints, bushes" },
  { name: "Braking", icon: "🛑", detail: "Pads, discs, cylinders" },
  { name: "Cooling", icon: "❄️", detail: "Radiators, fans, hoses" }
];

export const products: Product[] = [
  { id: 1, name: "Ignition coil — Toyota NZ", category: "Electrical", vehicle: "Toyota Vitz / Platz (NZ engine)", price: 2500, shop: "Metro Auto Spares", location: "Nairobi, Industrial Area", condition: "New", image: "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=900&q=80", featured: true },
  { id: 2, name: "Alternator assembly", category: "Electrical", vehicle: "Toyota / selected models", price: 8500, shop: "Eastlands Motor Parts", location: "Nairobi, Eastlands", condition: "Tested used", image: "https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=900&q=80" },
  { id: 3, name: "Front brake pad set", category: "Braking", vehicle: "Nissan Note E11", price: 3200, shop: "Prime Parts Kenya", location: "Nairobi, Kirinyaga Road", condition: "New", image: "https://images.unsplash.com/photo-1487754180451-c456f719a1fc?auto=format&fit=crop&w=900&q=80", featured: true },
  { id: 4, name: "Radiator assembly", category: "Cooling", vehicle: "Mazda Demio 2008–2014", price: 7800, shop: "Metro Auto Spares", location: "Nairobi, Industrial Area", condition: "New", image: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=900&q=80" },
  { id: 5, name: "Fuel pump", category: "Engine parts", vehicle: "Subaru Impreza (selected models)", price: 4600, shop: "Highway Spares", location: "Nakuru Town", condition: "New", image: "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=900&q=80" },
  { id: 6, name: "Side mirror — right", category: "Body parts", vehicle: "Toyota Fielder 2007–2012", price: 5500, shop: "Prime Parts Kenya", location: "Nairobi, Kirinyaga Road", condition: "New", image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=80" },
  { id: 7, name: "Shock absorber pair", category: "Suspension", vehicle: "Honda Fit GD", price: 9200, shop: "Coastline Auto", location: "Mombasa", condition: "New", image: "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=900&q=80" },
  { id: 8, name: "Starter motor", category: "Electrical", vehicle: "Toyota Probox / Succeed", price: 6800, shop: "Eastlands Motor Parts", location: "Nairobi, Eastlands", condition: "Tested used", image: "https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=900&q=80" }
];