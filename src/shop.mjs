// Shop content. Prices are in ILS (₪). Everything marked DRAFT needs the owner's real values.
export const shop = {
  // false = shop shows as greyed-out 'SHOP — SOON' in the menu, and no shop pages, cart or checkout are built.
  open: false,
  currency: 'ILS',
  symbol: '₪',
  // DRAFT: flat shipping inside Israel.
  shipping: { label: 'SHIPPING IN ISRAEL', price: 30, freeOver: 300 },
  // Checkout provider. Until a provider is set, the cart shows "CHECKOUT OPENS SOON".
  // provider: 'paypal' + paypalClientId turns on PayPal checkout (cards + PayPal).
  checkout: { provider: null, paypalClientId: '' },
  intro: 'FROGFACE CLOTHING. SMALL RUNS, PRINTED IN ISRAEL. WHEN IT’S GONE IT’S GONE.',
  info: [
    ['SHIPPING', 'Ships within Israel in 3–7 business days. DRAFT: confirm times and price.'],
    ['RETURNS', 'You can cancel an order within 14 days of receiving it, unworn and with tags. DRAFT: confirm policy.'],
    ['QUESTIONS', 'Sizes, stock or a custom order: write to FROGFACE.INFO@GMAIL.COM.'],
  ],
  products: [
    { id: 'tracksuit', name: 'FROGFACE TRACKSUIT', price: 380, draft: true,
      desc: 'Zip hoodie and jogger set with the FROGFACE mark. Heavyweight cotton fleece.',
      sizes: ['S', 'M', 'L', 'XL'],
      colors: [
        { name: 'GREY', img: 'assets/shop/tracksuit-grey.jpg' },
        { name: 'BLACK', img: 'assets/shop/tracksuit-black.jpg' },
        { name: 'TEAL', img: 'assets/shop/tracksuit-teal.jpg' },
        { name: 'WHITE', img: 'assets/shop/tracksuit-white.jpg' },
      ],
      images: ['assets/shop/tracksuit-grey.jpg', 'assets/shop/tracksuit-black.jpg', 'assets/shop/tracksuit-teal.jpg', 'assets/shop/tracksuit-white.jpg'] },
    { id: 'good-day-hoodie', name: 'GOOD DAY HOODIE', price: 100, compareAt: 180, draft: true,
      desc: 'Black hoodie, 200 gsm polyester/cotton, prints on the hood, sleeves and front. Reinforced stitching and a kangaroo pocket.',
      sizes: ['S', 'M', 'L', 'XL'],
      images: ['assets/shop/hoodie.jpg', 'assets/shop/hoodie-back.jpg', 'assets/shop/hoodie-flash.jpg'] },
    { id: 'boxing-shorts', name: 'FROGFACE BOXING SHORTS', price: 160, draft: true,
      desc: 'Red satin boxing shorts with the FROGFACE waistband and swords.',
      sizes: ['S', 'M', 'L', 'XL'],
      images: ['assets/shop/shorts.jpg', 'assets/shop/shorts-look.jpg'] },
    { id: 'boxing-academy-ls', name: 'BOXING ACADEMY LONG SLEEVE', price: 150, draft: true,
      desc: 'Cream long sleeve with the FROGFACE BOXING ACADEMY poster print on the back.',
      sizes: ['S', 'M', 'L', 'XL'],
      images: ['assets/shop/boxing-ls.jpg'] },
    { id: 'fist-tee', name: 'FROGFACE FIST TEE', price: 120, draft: true,
      desc: 'Pink tee, small mark on the chest, fist print on the back.',
      sizes: ['S', 'M', 'L', 'XL'],
      images: ['assets/shop/fist-tee.jpg'] },
    { id: 'smoke-tee', name: 'YOU ARE WHAT YOU SMOKE TEE', price: 120, draft: true,
      desc: 'Black tee with a glow-green print on the back.',
      sizes: ['S', 'M', 'L', 'XL'],
      images: ['assets/shop/smoke-tee.jpg'] },
  ],
};
