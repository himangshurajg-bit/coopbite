import type { Restaurant, Offer } from '../domain/types'

// Rich realistic seed data — Guwahati-tilted + pan-India favourites.
// Adapter/remote integration: replace SEED_* with fetch('/api/...') in apiAdapter.ts.

export const OFFERS: Offer[] = [
  { id: 'of1', title: 'CoopCycle First Order', description: '50% off up to ₹150 on your first order', code: 'WELCOME50', discountPct: 50, minOrder: 199, expires: 'Dec 31', scope: 'all' },
  { id: 'of2', title: 'Free Bike Delivery', description: 'Zero delivery fee above ₹299', code: 'FREEDEL', flatOff: 40, minOrder: 299, expires: 'This week', scope: 'all' },
  { id: 'of3', title: 'Assam Thali Love', description: '25% off Assamese specials', code: 'ASSAM25', discountPct: 25, minOrder: 249, expires: 'Sunday', scope: 'cuisine', cuisine: 'Assamese' },
  { id: 'of4', title: 'Burger Duo', description: 'Flat ₹100 off on Desi Burger House', code: 'BURGER100', flatOff: 100, minOrder: 399, expires: 'Dec 20', scope: 'restaurant', restaurantId: 'r3' },
  { id: 'of5', title: 'Healthy Bowl Week', description: '30% off salads & bowls', code: 'FIT30', discountPct: 30, minOrder: 179, expires: 'Dec 25', scope: 'cuisine', cuisine: 'Healthy' },
]

export const RESTAURANTS: Restaurant[] = [
  {
    id: 'r1',
    name: 'Baanhfol — Assamese Kitchen',
    cuisines: ['Assamese', 'Thali', 'Regional'],
    rating: 4.8, reviewsCount: 2841,
    deliveryTimeMins: 28, deliveryFee: 29, distanceKm: 1.6, minOrder: 149,
    image: '🌿', tags: ['Bestseller', 'Co-op owned'],
    isOpen: true,
    offers: ['ASSAM25: 25% off', 'FREEDEL above ₹299'],
    menu: [
      { id: 'r1-m1', name: 'Assamese Masala Thali (Veg)', description: 'Joha rice, masoor dal, seasonal sabzi, khar, pitika, papad, doi & sweet', price: 249, image: '🍛', diet: 'veg', rating: 4.9, reviewsCount: 842, isBestseller: true, addons: [{id:'a1',name:'Extra khar',price:30},{id:'a2',name:'Smoked pork fry',price:120}], prepTimeMins: 20 },
      { id: 'r1-m2', name: 'Smoked Pork + Bhat Combo', description: 'Smoked pork curry, steamed rice, aloo pitika, tenga', price: 299, image: '🍖', diet: 'non-veg', rating: 4.8, reviewsCount: 611, isPopular: true, addons: [{id:'a3',name:'Extra rice',price:40}], prepTimeMins: 25 },
      { id: 'r1-m3', name: 'Fish Tenga + Rice', description: 'Tangy fish curry with tomato & lemon, hillai fish', price: 329, image: '🐟', diet: 'non-veg', rating: 4.7, reviewsCount: 402, addons: [{id:'a4',name:'Extra fish piece',price:80}], prepTimeMins: 30 },
      { id: 'r1-m4', name: 'Masala Chai & Jhangur Pitha', description: 'Spiced chai with crunchy rice pitha (2 pc)', price: 89, image: '🍵', diet: 'veg', rating: 4.6, reviewsCount: 318, addons: [{id:'a5',name:'Extra pitha',price:25}], prepTimeMins: 10 },
      { id: 'r1-m5', name: 'Chicken Curry Meal', description: 'Country chicken curry, rice, dal, salad', price: 279, image: '🍗', diet: 'non-veg', rating: 4.7, reviewsCount: 529, addons: [{id:'a6',name:'Butter naan',price:45}], prepTimeMins: 22 },
    ],
    reviews: [
      { id: 'rv1', author: 'Parag G.', rating: 5, text: 'Thali tasted exactly like home. Khar was perfect, not overdone. Packaging was leak-proof.', dish: 'Assamese Masala Thali', date: '2 days ago', helpful: 42 },
      { id: 'rv2', author: 'Ananya D.', rating: 4, text: 'Smoked pork is legit smoky, generous portion. Delivery slightly late but food arrived hot.', dish: 'Smoked Pork + Bhat', date: '5 days ago', helpful: 18 },
      { id: 'rv3', author: 'Rahul B.', rating: 5, text: 'Best Assamese food near campus. Co-op couriers were polite and fast.', date: '1 week ago', helpful: 31 },
    ],
  },
  {
    id: 'r2',
    name: 'Spice Route — North Indian',
    cuisines: ['North Indian', 'Tandoor', 'Mughlai'],
    rating: 4.6, reviewsCount: 5120,
    deliveryTimeMins: 35, deliveryFee: 39, distanceKm: 2.8, minOrder: 199,
    image: '🌶️', tags: ['Fast delivery'],
    isOpen: true,
    offers: ['WELCOME50: 50% off first order'],
    menu: [
      { id: 'r2-m1', name: 'Butter Chicken + Naan', description: 'Creamy tomato makhani, charcoal chicken, butter naan', price: 349, image: '🧈', diet: 'non-veg', rating: 4.8, reviewsCount: 1204, isBestseller: true, addons: [{id:'b1',name:'Extra naan',price:45},{id:'b2',name:'Mint chutney',price:20}], prepTimeMins: 28 },
      { id: 'r2-m2', name: 'Paneer Tikka Angara', description: 'Smoky paneer, mint chutney, onion rings', price: 279, image: '🫓', diet: 'veg', rating: 4.6, reviewsCount: 733, addons: [{id:'b3',name:'Cheese tikka',price:60}], prepTimeMins: 20 },
      { id: 'r2-m3', name: 'Dal Makhani + Jeera Rice', description: 'Slow-cooked black dal, jeera rice', price: 229, image: '🍲', diet: 'veg', rating: 4.7, reviewsCount: 654, addons: [{id:'b4',name:'White butter',price:15}], prepTimeMins: 18 },
      { id: 'r2-m4', name: 'Chicken Biryani (Hundy)', description: 'Seeraga samba rice, saffron, mirchi ka salan', price: 289, image: '🍚', diet: 'non-veg', rating: 4.6, reviewsCount: 902, addons: [{id:'b5',name:'Egg masala',price:35}], prepTimeMins: 30 },
    ],
    reviews: [
      { id: 'rv4', author: 'Subhadeep', rating: 4, text: 'Butter chicken is rich and proper. Naan stayed soft.', date: '3 days ago', helpful: 22 },
      { id: 'rv5', author: 'Mum', rating: 5, text: 'Less spicy as requested — they actually listened!', date: '4 days ago', helpful: 15 },
    ],
  },
  {
    id: 'r3',
    name: 'Desi Burger House',
    cuisines: ['Burgers', 'Fast Food', 'Shakes'],
    rating: 4.4, reviewsCount: 8930,
    deliveryTimeMins: 22, deliveryFee: 25, distanceKm: 1.2, minOrder: 129,
    image: '🍔', tags: ['Bestseller', 'Under 30 min'],
    isOpen: true,
    offers: ['BURGER100: ₹100 off above ₹399'],
    menu: [
      { id: 'r3-m1', name: 'Chicken Zinger Burger', description: 'Crispy zinger, cheese, house sauce, brioche bun', price: 149, image: '🍔', diet: 'non-veg', rating: 4.5, reviewsCount: 2100, isPopular: true, addons: [{id:'c1',name:'Extra cheese',price:30},{id:'c2',name:'Peri peri fries',price:89}], prepTimeMins: 12 },
      { id: 'r3-m2', name: 'Paneer Crunch Burger', description: 'Spiced paneer patty, mint mayo', price: 129, image: '🥬', diet: 'veg', rating: 4.4, reviewsCount: 1180, addons: [{id:'c3',name:'Cheese slice',price:30}], prepTimeMins: 12 },
      { id: 'r3-m3', name: 'Chicken Popcorn (M)', description: 'Popcorn chicken, dips', price: 119, image: '🍿', diet: 'non-veg', rating: 4.3, reviewsCount: 845, addons: [{id:'c4',name:'BBQ dip',price:20}], prepTimeMins: 10 },
      { id: 'r3-m4', name: 'Oreo Thick Shake', description: 'Vanilla shake, oreo crumbs, chocolate drizzle', price: 139, image: '🥤', diet: 'egg', rating: 4.6, reviewsCount: 976, addons: [{id:'c5',name:'Extra oreo',price:25}], prepTimeMins: 8 },
    ],
    reviews: [
      { id: 'rv6', author: 'Paul B.', rating: 4, text: 'Zinger is juicy, bun didn’t get soggy. Good value.', date: '2 days ago', helpful: 27 },
      { id: 'rv7', author: 'Kaushik K.', rating: 5, text: 'Shake is thick, not watery. Will reorder.', date: '6 days ago', helpful: 19 },
    ],
  },
  {
    id: 'r4',
    name: 'Green Bowl — Healthy',
    cuisines: ['Healthy', 'Salads', 'Bowls'],
    rating: 4.7, reviewsCount: 2145,
    deliveryTimeMins: 26, deliveryFee: 35, distanceKm: 3.1, minOrder: 179,
    image: '🥗', tags: ['Vegan options'],
    isOpen: true,
    offers: ['FIT30: 30% off bowls'],
    menu: [
      { id: 'r4-m1', name: 'Quinoa Buddha Bowl', description: 'Quinoa, roasted chickpea, avocado, tahini', price: 269, image: '🥙', diet: 'vegan', rating: 4.6, reviewsCount: 432, addons: [{id:'d1',name:'Extra avocado',price:60},{id:'d2',name:'Hummus',price:45}], prepTimeMins: 18 },
      { id: 'r4-m2', name: 'Grilled Chicken Salad', description: 'Chicken, greens, feta, balsamic', price: 289, image: '🥗', diet: 'non-veg', rating: 4.7, reviewsCount: 389, addons: [{id:'d3',name:'Sourdough',price:40}], prepTimeMins: 16 },
      { id: 'r4-m3', name: 'Millet Khichdi Bowl', description: 'Millet, moong dal, veggies, ghee tadka', price: 189, image: '🍜', diet: 'veg', rating: 4.5, reviewsCount: 298, addons: [{id:'d4',name:'Papad',price:15}], prepTimeMins: 15 },
    ],
    reviews: [
      { id: 'rv8', author: 'Sreya', rating: 5, text: 'Fresh, not drenched in dressing. Portion is honest.', date: '3 days ago', helpful: 12 },
    ],
  },
  {
    id: 'r5',
    name: 'Downtown Pizza Co.',
    cuisines: ['Pizza', 'Italian', 'Pasta'],
    rating: 4.5, reviewsCount: 3260,
    deliveryTimeMins: 38, deliveryFee: 49, distanceKm: 4.0, minOrder: 249,
    image: '🍕', tags: ['Wood-fired'],
    isOpen: true,
    offers: ['FREEDEL above ₹299'],
    menu: [
      { id: 'r5-m1', name: 'Margherita Wood-Fired', description: 'San Marzano, mozzarella di bufala, basil', price: 299, image: '🍕', diet: 'veg', rating: 4.7, reviewsCount: 1100, isBestseller: true, addons: [{id:'e1',name:'Burrata',price:90},{id:'e2',name:'Chilli oil',price:15}], prepTimeMins: 25 },
      { id: 'r5-m2', name: 'Pepperoni & Honey', description: 'Pepperoni, honey drizzle, mozzarella', price: 379, image: '🍕', diet: 'non-veg', rating: 4.6, reviewsCount: 760, addons: [{id:'e3',name:'Extra pepperoni',price:70}], prepTimeMins: 25 },
      { id: 'r5-m3', name: 'Arrabbiata Pasta', description: 'Spicy tomato, garlic, parmesan', price: 259, image: '🍝', diet: 'veg', rating: 4.5, reviewsCount: 540, addons: [{id:'e4',name:'Garlic bread',price:55}], prepTimeMins: 20 },
    ],
    reviews: [
      { id: 'rv9', author: 'Devang', rating: 4, text: 'Crust is leopard-spotted, proper wood-fired. Cheese pull is real.', date: '4 days ago', helpful: 20 },
    ],
  },
  {
    id: 'r6',
    name: 'Momo Street — Steamed & Fried',
    cuisines: ['Momos', 'Street Food', 'Asian'],
    rating: 4.5, reviewsCount: 4120,
    deliveryTimeMins: 24, deliveryFee: 20, distanceKm: 0.9, minOrder: 99,
    image: '🥟', tags: ['Street classic'],
    isOpen: true,
    offers: ['WELCOME50 applies'],
    menu: [
      { id: 'r6-m1', name: 'Chicken Steamed Momo (8 pc)', description: 'Juicy momo, spicy red chutney', price: 129, image: '🥟', diet: 'non-veg', rating: 4.6, reviewsCount: 1800, isPopular: true, addons: [{id:'f1',name:'Extra chutney',price:15}], prepTimeMins: 14 },
      { id: 'r6-m2', name: 'Veg Fried Momo (8 pc)', description: 'Crisp fried, schezwan dust', price: 109, image: '🥟', diet: 'veg', rating: 4.4, reviewsCount: 990, addons: [{id:'f2',name:'Mayo dip',price:20}], prepTimeMins: 14 },
      { id: 'r6-m3', name: 'Tandoori Momo (8 pc)', description: 'Charred, smoky, mint chutney', price: 169, image: '🔥', diet: 'non-veg', rating: 4.5, reviewsCount: 620, addons: [{id:'f3',name:'Butter glaze',price:25}], prepTimeMins: 20 },
    ],
    reviews: [
      { id: 'rv10', author: 'Himangshu', rating: 5, text: 'Chutney is fiery in the best way. Momo skin is thin, no doughy bite.', date: '1 day ago', helpful: 36 },
    ],
  },
]

export const DEFAULT_ADDRESSES = [
  { id: 'addr1', label: 'Home', line1: 'House 12, Majpather No.1', line2: 'Near TB Road', city: 'Guwahati', pincode: '781001', landmark: 'Opposite K.R. Girls School', isDefault: true },
  { id: 'addr2', label: 'College', line1: 'Room 214, Science Block', line2: 'KV No.1 Campus', city: 'Guwahati', pincode: '781001', landmark: 'Gate 2', isDefault: false },
]
