export const CITIES = [
  "Agartala", "Agra", "Ahmedabad", "Aizawl", "Ajmer", "Akola", "Aligarh", "Alwar", "Ambala", "Amravati",
  "Amritsar", "Anand", "Anantapur", "Asansol", "Aurangabad", "Bareilly", "Belagavi", "Bengaluru", "Bhagalpur", "Bhavnagar",
  "Bhopal", "Bhubaneswar", "Bikaner", "Bilaspur", "Bokaro", "Chandigarh", "Chennai", "Coimbatore", "Cuttack", "Dehradun",
  "Delhi", "Dhanbad", "Durgapur", "Erode", "Faridabad", "Firozabad", "Gandhinagar", "Ghaziabad", "Goa", "Gorakhpur",
  "Guntur", "Gurugram", "Guwahati", "Gwalior", "Hubballi", "Hyderabad", "Imphal", "Indore", "Jabalpur", "Jaipur",
  "Jalandhar", "Jalgaon", "Jammu", "Jamnagar", "Jamshedpur", "Jhansi", "Jodhpur", "Kanpur", "Kannur", "Karnal",
  "Kochi", "Kolhapur", "Kolkata", "Kollam", "Kota", "Kozhikode", "Kurnool", "Lucknow", "Ludhiana", "Madurai",
  "Mangaluru", "Meerut", "Moradabad", "Mumbai", "Mysuru", "Nagpur", "Nanded", "Nashik", "Navi Mumbai", "Nellore",
  "Noida", "Panaji", "Panipat", "Patna", "Prayagraj", "Puducherry", "Pune", "Raipur", "Rajkot", "Ranchi",
  "Rohtak", "Rourkela", "Salem", "Shimla", "Siliguri", "Solapur", "Srinagar", "Surat", "Thane", "Thiruvananthapuram",
  "Thrissur", "Tiruchirappalli", "Tirunelveli", "Tirupati", "Udaipur", "Ujjain", "Vadodara", "Varanasi", "Vijayawada", "Visakhapatnam",
  "Warangal",
];

export const CITY_KEY = "fwy-city";

export function readCity() {
  if (typeof window === "undefined") return "";
  const stored = localStorage.getItem(CITY_KEY);
  if (stored) return stored;
  const match = document.cookie.match(/(?:^|; )fwy_city=([^;]*)/);
  return match ? decodeURIComponent(match[1]) : "";
}

export function writeCity(value) {
  const next = String(value || "");
  if (next) {
    localStorage.setItem(CITY_KEY, next);
    document.cookie = `fwy_city=${encodeURIComponent(next)}; path=/; max-age=31536000; samesite=lax`;
  } else {
    localStorage.removeItem(CITY_KEY);
    document.cookie = "fwy_city=; path=/; max-age=0; samesite=lax";
  }
  window.dispatchEvent(new CustomEvent("fwy-city", { detail: next }));
}

