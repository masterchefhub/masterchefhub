/* MasterChefHub: food menu. EDIT THIS FILE to change dishes, prices and toppings.
 * price is in dollars. cat must be one of the ids in CATS below.
 * After you edit it on GitHub, the site updates by itself. */
export const CURRENCY = 'USD';
export const FEE = 3.00;          /* flat delivery fee in dollars (use 0 for free delivery) */
export const MIN_ORDER = 0;       /* no minimum: one meal or one drink is fine */

/* ---- STRIPE (sandbox / test mode for now) ----
 * Memberships: Stripe payment links (one per plan). Orders: the checkout worker in /worker (see worker/README.md);
 * paste its address here once it is deployed. Leave CHECKOUT_URL empty to turn card checkout off. */
export const STRIPE_TEST = true;
export const CHECKOUT_URL = '';
export const STRIPE_PK = '';   /* Stripe PUBLISHABLE key (pk_test_...), safe to be public */
export const PLAN_LINKS = {
  'sous-chef': 'https://buy.stripe.com/test_6oUfZhbR8faIfLa46vc3m00',
  'head-chef': 'https://buy.stripe.com/test_aFa3cv8EWbYwdD246vc3m01',
  'executive-chef': 'https://buy.stripe.com/test_6oU5kD5sK9Qo42s9qPc3m02'
};
/* members cancel, update their card or see invoices here */
export const PORTAL_URL = 'https://billing.stripe.com/p/login/test_6oUfZhbR8faIfLa46vc3m00';
export const TIPS = [0, 10, 15, 20];   /* quick tip buttons, in percent */

/* "Fresh and homemade" costs a little more than "Basic". small items +3, meals +4, big dinners +6. */
export const freshExtra = price => (price < 10 ? 3 : price < 20 ? 4 : 6);

export const CATS = [
  ['all', 'All'],
  ['sandwiches', 'Sandwiches'],
  ['mains', 'Burgers and mains'],
  ['pasta', 'Pasta'],
  ['breakfast', 'Breakfast'],
  ['sides', 'Sides'],
  ['sweets', 'Cakes and sweets'],
  ['exclusive', 'Member exclusives'],
  ['drinks', 'Drinks'],
  ['dinners', 'Dinners and platters']
];

/* ---------- choices shown when a customer picks a dish ----------
 * type 'one'  = pick exactly one (req: true) or at most one
 * type 'multi' = pick any number
 * each choice is [name, extra price in dollars]                    */
const SAUCES = [['Mayo', 0], ['Mustard', 0], ['Ketchup', 0], ['Ranch', 0.5], ['Honey mustard', 0.5], ['BBQ sauce', 0.5], ['Hot sauce', 0]];
const VEG = [['Lettuce', 0], ['Tomato', 0], ['Pickles', 0], ['Red onion', 0], ['Cucumber', 0]];
const SODAS = [['Coca-Cola', 0], ['Diet Coke', 0], ['Pepsi', 0], ['Dr Pepper', 0], ['Sprite', 0], ['Fanta Orange', 0], ['Mountain Dew', 0], ['Root beer', 0]];
export const GROUPS = {
  bread: { label: 'Bread', type: 'one', req: true, choices: [['White', 0], ['Wheat', 0], ['Sourdough', 0.5], ['Toasted white', 0]] },
  sauces: { label: 'Sauces', type: 'multi', choices: SAUCES },
  sandTop: { label: 'Toppings', type: 'multi', choices: VEG.concat([['Extra cheese', 1], ['Bacon', 2], ['Avocado', 1.5], ['Extra meat', 3]]) },
  bun: { label: 'Bun', type: 'one', req: true, choices: [['Sesame bun', 0], ['Plain bun', 0], ['Brioche bun', 0.75]] },
  patty: { label: 'Patty', type: 'one', req: true, choices: [['Single', 0], ['Double', 4]] },
  cheese: { label: 'Cheese', type: 'one', choices: [['American', 0], ['Cheddar', 0], ['Swiss', 0], ['Pepper jack', 0.5], ['No cheese', 0]] },
  burgerTop: { label: 'Toppings', type: 'multi', choices: VEG.concat([['Bacon', 2], ['Fried egg', 1.5], ['Grilled onions', 0.5], ['Jalapenos', 0.5], ['Avocado', 1.5]]) },
  dogTop: { label: 'Toppings', type: 'multi', choices: [['Mustard', 0], ['Ketchup', 0], ['Relish', 0], ['Onions', 0], ['Sauerkraut', 0.5], ['Chili', 1.5], ['Cheese', 1]] },
  mainSauce: { label: 'Sauces and dips', type: 'multi', choices: [['Sour cream', 0], ['Salsa', 0], ['Guacamole', 1.5], ['Ranch', 0.5], ['BBQ sauce', 0.5], ['Honey mustard', 0.5], ['Ketchup', 0], ['Hot sauce', 0]] },
  mainExtra: { label: 'Extras', type: 'multi', choices: [['Extra cheese', 1], ['Extra meat', 3], ['Side of rice', 2.5], ['Side of fries', 3]] },
  soupExtra: { label: 'Extras', type: 'multi', choices: [['Crackers', 0], ['Grated cheese', 0.5], ['Grilled cheese on the side', 4.5], ['Extra bread', 1.5]] },
  pastaType: { label: 'Pasta', type: 'one', req: true, choices: [['Spaghetti', 0], ['Penne', 0], ['Rigatoni', 0], ['Shells', 0]] },
  pastaExtra: { label: 'Toppings', type: 'multi', choices: [['Parmesan', 0], ['Extra sauce', 1], ['Meatballs', 4], ['Grilled chicken', 4.5], ['Mushrooms', 1.5], ['Garlic bread', 3.5]] },
  bfTop: { label: 'Toppings and sides', type: 'multi', choices: [['Butter', 0], ['Maple syrup', 0], ['Whipped cream', 0.75], ['Strawberries', 1.5], ['Blueberries', 1.5], ['Chocolate chips', 1], ['Bacon (2)', 2.5], ['Sausage (2)', 2.5]] },
  eggs: { label: 'Eggs', type: 'one', req: true, choices: [['Scrambled', 0], ['Fried', 0], ['Over easy', 0], ['Sunny side up', 0]] },
  omeFill: { label: 'Fillings', type: 'multi', choices: [['Cheese', 0], ['Ham', 1], ['Peppers', 0.5], ['Onions', 0.5], ['Mushrooms', 1], ['Spinach', 0.5]] },
  sideDip: { label: 'Dips', type: 'multi', choices: [['Ketchup', 0], ['Ranch', 0.5], ['Cheese sauce', 1], ['BBQ sauce', 0.5], ['Honey mustard', 0.5], ['Garlic mayo', 0.5]] },
  sideSize: { label: 'Size', type: 'one', req: true, choices: [['Regular', 0], ['Large', 2]] },
  sideExtra: { label: 'Extras', type: 'multi', choices: [['Extra butter', 0.5], ['Grated cheese', 1], ['Bacon bits', 1.5]] },
  dressing: { label: 'Dressing', type: 'one', req: true, choices: [['Ranch', 0], ['Italian', 0], ['Caesar', 0], ['Balsamic', 0], ['No dressing', 0]] },
  saladTop: { label: 'Toppings', type: 'multi', choices: [['Croutons', 0.5], ['Cheese', 1], ['Grilled chicken', 4.5], ['Bacon bits', 1.5], ['Avocado', 1.5]] },
  sweetExtra: { label: 'Extras', type: 'multi', choices: [['Scoop of vanilla ice cream', 2], ['Whipped cream', 0.75], ['Chocolate sauce', 0.75], ['Caramel sauce', 0.75], ['Sprinkles', 0.5], ['Warm it up', 0]] },
  iceOpt: { label: 'Ice', type: 'one', req: true, choices: [['Regular ice', 0], ['Light ice', 0], ['No ice', 0]] },
  soda: { label: 'Which soda?', type: 'one', req: true, choices: SODAS },
  sodaKind: { label: 'Which soda?', type: 'one', req: true, choices: SODAS },
  beer: { label: 'Which beer?', type: 'one', req: true, choices: [['Bud Light', 0], ['Coors Light', 0], ['Miller Lite', 0], ['Corona', 0.5], ['Modelo', 0.5], ['Heineken', 1], ['Stella Artois', 1], ['Blue Moon', 1]] },
  tea: { label: 'Tea', type: 'one', req: true, choices: [['Sweet', 0], ['Unsweet', 0], ['Half and half', 0]] },
  lemon: { label: 'Flavor', type: 'one', req: true, choices: [['Classic', 0], ['Strawberry', 0.5], ['Peach', 0.5], ['Mint', 0.5]] },
  juiceSize: { label: 'Size', type: 'one', req: true, choices: [['Regular', 0], ['Large', 1.5]] },
  shakeFlavor: { label: 'Flavor', type: 'one', req: true, choices: [['Strawberry', 0], ['Chocolate', 0], ['Vanilla', 0], ['Cookies and cream', 0.75]] },
  hotExtra: { label: 'Extras', type: 'multi', choices: [['Marshmallows', 0], ['Whipped cream', 0.5], ['Caramel drizzle', 0.5]] },
  coffeeHow: { label: 'How do you like it?', type: 'one', req: true, choices: [['Hot', 0], ['Iced', 0]] },
  coffeeAdd: { label: 'Add', type: 'multi', choices: [['Cream', 0], ['Sugar', 0], ['Milk', 0], ['Vanilla', 0.5], ['Caramel', 0.5]] },
  waterKind: { label: 'Water', type: 'one', req: true, choices: [['Still', 0], ['Sparkling', 0.5]] },
  steakTemp: { label: 'How do you want it cooked?', type: 'one', req: true, choices: [['Rare', 0], ['Medium rare', 0], ['Medium', 0], ['Medium well', 0], ['Well done', 0]] },
  steakTop: { label: 'Add on top', type: 'multi', choices: [['Garlic butter', 1], ['Grilled onions', 1], ['Mushrooms', 1.5], ['Steak sauce', 0]] },
  dinnerSide: { label: 'Extra sides', type: 'multi', choices: [['Mac and cheese', 7], ['Coleslaw', 5], ['Garlic bread', 4.5], ['Salad', 6], ['Corn on the cob', 4.5], ['Mashed potatoes', 5]] },
  wingSauce: { label: 'Wing sauce', type: 'one', req: true, choices: [['Mild buffalo', 0], ['Hot buffalo', 0], ['BBQ', 0], ['Garlic parmesan', 0], ['Honey garlic', 0], ['Plain, no sauce', 0]] },
  wingDip: { label: 'Dip', type: 'one', choices: [['Ranch', 0], ['Blue cheese', 0], ['No dip', 0]] },
  pizzaTop: { label: 'Toppings', type: 'multi', choices: [['Pepperoni', 0], ['Sausage', 1.5], ['Mushrooms', 1], ['Peppers', 1], ['Onions', 0.5], ['Olives', 1], ['Extra cheese', 2]] }
};
/* which groups each kind of dish shows */
export const SETS = {
  sandwich: ['bread', 'sauces', 'sandTop'], burger: ['bun', 'patty', 'cheese', 'sauces', 'burgerTop'], hotdog: ['dogTop', 'sauces'],
  main: ['mainSauce', 'mainExtra'], soup: ['soupExtra'], pasta: ['pastaType', 'pastaExtra'], breakfast: ['bfTop'], omelette: ['omeFill', 'bfTop'],
  side: ['sideDip', 'sideSize', 'sideExtra'], salad: ['dressing', 'saladTop'], sweet: ['sweetExtra'],
  soda: ['soda', 'iceOpt'], soda2: ['sodaKind'], beer: ['beer'], cold: ['lemon', 'iceOpt'], tea: ['tea', 'iceOpt'], shake: ['shakeFlavor', 'hotExtra'], hot: ['hotExtra'], coffee: ['coffeeHow', 'coffeeAdd'], water: ['waterKind'],
  steak: ['steakTemp', 'steakTop', 'dinnerSide'], dinner: ['dinnerSide'], wings: ['wingSauce', 'wingDip', 'dinnerSide'], pizza: ['pizzaTop']
};
const DEFAULT_SET = { sandwiches: 'sandwich', mains: 'main', pasta: 'pasta', breakfast: 'breakfast', sides: 'side', sweets: 'sweet', drinks: 'cold', dinners: 'dinner' };

/* Dishes that are not on the owner's list. Hidden from the site (not deleted): remove an id here to bring a dish back. */
const HIDDEN = new Set(['tomato-soup','chicken-soup','chicken-rice','fried-rice','fish-chips','oatmeal','avocado-toast','waffles','french-toast','apple-pie','banana-bread','ice-cream','corn','garlic-bread','bbq-ribs','shrimp-scampi','salmon-dinner','roast-chicken']);
const ALL_DISHES = [
  { id: 'grilled-cheese', cat: 'sandwiches', name: 'Grilled cheese', price: 17.99, desc: 'Toasted bread with melted cheese.' },
  { id: 'turkey-sandwich', cat: 'sandwiches', name: 'Turkey sandwich', price: 20.99, desc: 'Turkey, lettuce, tomato and mayo on soft bread.' },
  { id: 'blt', cat: 'sandwiches', name: 'BLT sandwich', price: 21.99, desc: 'Crispy bacon, lettuce and tomato on toast.' },
  { id: 'ham-cheese', cat: 'sandwiches', name: 'Ham and cheese', price: 20.99, desc: 'Sliced ham and cheese, cold or toasted.' },
  { id: 'club', cat: 'sandwiches', name: 'Club sandwich', price: 25.99, desc: 'Three layers of toast, turkey, bacon, lettuce and tomato.' },
  { id: 'chicken-sandwich', cat: 'sandwiches', name: 'Crispy chicken sandwich', price: 24.99, desc: 'Crunchy chicken on a bun with lettuce and tomato.' },
  { id: 'pbj', cat: 'sandwiches', name: 'Peanut butter and jelly', price: 13.99, desc: 'A classic. Tell us in the notes if there is a nut allergy.' },
  { id: 'philly-cheesesteak', cat: 'sandwiches', name: 'Philly cheesesteak', price: 22.99, desc: 'Sliced steak, melted cheese and grilled onions on a toasted roll.', set: 'sandwich' },
  { id: 'tuna-melt', cat: 'sandwiches', name: 'Tuna melt', price: 19.99, desc: 'Tuna salad and melted cheese on toasted bread.', set: 'sandwich' },
  { id: 'chicken-wrap', cat: 'sandwiches', name: 'Chicken wrap', price: 20.99, desc: 'Grilled chicken, lettuce and sauce in a soft tortilla.', set: 'sandwich' },
  { id: 'meatball-sub', cat: 'sandwiches', name: 'Meatball sub', price: 21.99, desc: 'Homemade meatballs, marinara and melted cheese on a long roll.', set: 'sandwich' },
  { id: 'cheeseburger', cat: 'mains', name: 'Cheeseburger', price: 25.99, desc: 'Beef patty, melted cheese, lettuce and tomato on a bun.', set: 'burger' },
  { id: 'hamburger', cat: 'mains', name: 'Hamburger', price: 22.99, desc: 'A juicy beef patty with lettuce and tomato.', set: 'burger' },
  { id: 'hotdog', cat: 'mains', name: 'Hot dog', price: 16.99, desc: 'A grilled hot dog in a soft bun with mustard.', set: 'hotdog' },
  { id: 'tacos', cat: 'mains', name: 'Tacos (3)', price: 25.99, desc: 'Three crunchy tacos with beef, lettuce and tomato.', set: 'main' },
  { id: 'quesadilla', cat: 'mains', name: 'Cheese quesadilla', price: 21.99, desc: 'A grilled tortilla filled with melted cheese.', set: 'main' },
  { id: 'pizza-slice', cat: 'mains', name: 'Pepperoni pizza (2 slices)', price: 20.99, desc: 'Two big slices with cheese and pepperoni.', set: 'main' },
  { id: 'nuggets', cat: 'mains', name: 'Chicken nuggets (8)', price: 21.99, desc: 'Eight golden nuggets with a dipping sauce.', set: 'main' },
  { id: 'chicken-rice', cat: 'mains', name: 'Chicken and rice', price: 28.99, desc: 'Baked chicken with white rice and green veggies.', set: 'main' },
  { id: 'fried-rice', cat: 'mains', name: 'Egg fried rice', price: 22.99, desc: 'Rice fried with egg, peas and carrots.', set: 'main' },
  { id: 'tomato-soup', cat: 'mains', name: 'Tomato soup', price: 17.99, desc: 'Warm tomato soup, great with a grilled cheese.', set: 'soup' },
  { id: 'chicken-soup', cat: 'mains', name: 'Chicken noodle soup', price: 20.99, desc: 'Chicken, noodles and carrots in a warm broth.', set: 'soup' },
  { id: 'chicken-tenders', cat: 'mains', name: 'Chicken tenders (5)', price: 21.99, desc: 'Five crispy chicken tenders with a dipping sauce.', set: 'main' },
  { id: 'fish-chips', cat: 'mains', name: 'Fish and chips', price: 24.99, desc: 'Golden battered fish with a pile of crispy fries.', set: 'main' },
  { id: 'nachos', cat: 'mains', name: 'Loaded nachos', price: 20.99, desc: 'Tortilla chips with melted cheese, beans, salsa and jalapenos.', set: 'main' },
  { id: 'burrito', cat: 'mains', name: 'Beef burrito', price: 21.99, desc: 'A big tortilla stuffed with beef, rice, beans and cheese.', set: 'main' },
  { id: 'spaghetti-meat', cat: 'pasta', name: 'Spaghetti with meat sauce', price: 25.99, desc: 'Spaghetti with a simple tomato and beef sauce.' },
  { id: 'mac-cheese', cat: 'pasta', name: 'Mac and cheese', price: 22.99, desc: 'Creamy baked macaroni and cheese.' },
  { id: 'butter-noodles', cat: 'pasta', name: 'Buttered noodles', price: 18.99, desc: 'Noodles with butter, a little garlic and parmesan.' },
  { id: 'alfredo', cat: 'pasta', name: 'Chicken alfredo', price: 30.99, desc: 'Fettuccine with chicken in a creamy sauce.' },
  { id: 'lasagna', cat: 'pasta', name: 'Beef lasagna', price: 31.99, desc: 'Layers of pasta, beef sauce and cheese.' },
  { id: 'carbonara', cat: 'pasta', name: 'Spaghetti carbonara', price: 25.99, desc: 'Spaghetti with egg, bacon and parmesan in a silky sauce.' },
  { id: 'baked-ziti', cat: 'pasta', name: 'Baked ziti', price: 24.99, desc: 'Ziti baked with tomato sauce and a blanket of melted cheese.' },
  { id: 'pesto-pasta', cat: 'pasta', name: 'Pesto pasta', price: 22.99, desc: 'Pasta tossed in fresh basil pesto with cherry tomatoes.' },
  { id: 'eggs-toast', cat: 'breakfast', name: 'Scrambled eggs and toast', price: 18.99, desc: 'Three scrambled eggs with buttered toast.' },
  { id: 'pancakes', cat: 'breakfast', name: 'Pancakes', price: 20.99, desc: 'A stack of fluffy pancakes with syrup.' },
  { id: 'breakfast-sandwich', cat: 'breakfast', name: 'Egg and cheese sandwich', price: 17.99, desc: 'Fried egg and cheese on a toasted bun.' },
  { id: 'omelette', cat: 'breakfast', name: 'Cheese omelette', price: 20.99, desc: 'A fluffy three-egg omelette with cheese and herbs.', set: 'omelette' },
  { id: 'french-toast', cat: 'breakfast', name: 'French toast', price: 21.99, desc: 'Golden toast with syrup and fresh strawberries.' },
  { id: 'waffles', cat: 'breakfast', name: 'Waffles', price: 21.99, desc: 'A crispy waffle with butter and syrup.' },
  { id: 'oatmeal', cat: 'breakfast', name: 'Oatmeal bowl', price: 17.99, desc: 'Warm oatmeal with blueberries, banana and honey.' },
  { id: 'avocado-toast', cat: 'breakfast', name: 'Avocado toast', price: 19.99, desc: 'Toasted bread piled with smashed avocado and lemon.' },
  { id: 'bacon-eggs', cat: 'breakfast', name: 'Bacon and eggs plate', price: 20.99, desc: 'Crispy bacon and eggs cooked your way with toast.' },
  { id: 'fries', cat: 'sides', name: 'French fries', price: 11.99, desc: 'Hot, crispy and lightly salted.' },
  { id: 'salad', cat: 'sides', name: 'Side salad', price: 13.99, desc: 'Lettuce, tomato and cucumber with dressing.', set: 'salad' },
  { id: 'garlic-bread', cat: 'sides', name: 'Garlic bread', price: 11.99, desc: 'Toasted bread with garlic butter.' },
  { id: 'onion-rings', cat: 'sides', name: 'Onion rings', price: 14.99, desc: 'Crunchy golden onion rings.' },
  { id: 'mashed-potatoes', cat: 'sides', name: 'Mashed potatoes', price: 13.99, desc: 'Creamy mashed potatoes with gravy and butter.', set: 'side' },
  { id: 'corn', cat: 'sides', name: 'Buttered corn (2)', price: 11.99, desc: 'Two sweet corn cobs with butter.', set: 'side' },
  { id: 'mozzarella-sticks', cat: 'sides', name: 'Mozzarella sticks (6)', price: 14.99, desc: 'Six crispy sticks with melted cheese and marinara.', set: 'side' },
  { id: 'waffle-fries', cat: 'sides', name: 'Waffle fries', price: 13.99, desc: 'Crispy waffle-cut fries, lightly salted.', set: 'side' },
  { id: 'choc-cake', cat: 'sweets', name: 'Chocolate cake slice', price: 14.99, desc: 'A big slice of homemade chocolate cake.' },
  { id: 'vanilla-cake', cat: 'sweets', name: 'Vanilla cake slice', price: 14.99, desc: 'Soft vanilla cake with cream and a cherry.' },
  { id: 'brownies', cat: 'sweets', name: 'Brownies (2)', price: 13.99, desc: 'Two fudgy brownies.' },
  { id: 'cookies', cat: 'sweets', name: 'Chocolate chip cookies (3)', price: 13.99, desc: 'Three warm cookies.' },
  { id: 'cupcake', cat: 'sweets', name: 'Strawberry cupcake', price: 11.99, desc: 'A soft cupcake with pink frosting.' },
  { id: 'apple-pie', cat: 'sweets', name: 'Apple pie slice', price: 14.99, desc: 'Warm apple pie with a flaky crust.' },
  { id: 'banana-bread', cat: 'sweets', name: 'Banana bread (2 slices)', price: 13.99, desc: 'Moist banana bread with walnuts.' },
  { id: 'ice-cream', cat: 'sweets', name: 'Ice cream cone', price: 11.99, desc: 'Two scoops in a crunchy cone.' },
  { id: 'cheesecake', cat: 'sweets', name: 'Cheesecake slice', price: 14.99, desc: 'Creamy New York style cheesecake on a graham crust.', set: 'sweet' },
  { id: 'donuts', cat: 'sweets', name: 'Glazed donuts (3)', price: 13.99, desc: 'Three soft donuts with a sweet glaze.', set: 'sweet' },
  { id: 'cinnamon-roll', cat: 'sweets', name: 'Cinnamon roll', price: 13.99, desc: 'A warm roll with cinnamon swirl and sweet icing.', set: 'sweet' },
  { id: 'lemonade', cat: 'drinks', name: 'Lemonade', price: 4.99, desc: 'Cold lemonade.', set: 'cold' },
  { id: 'iced-tea', cat: 'drinks', name: 'Iced tea', price: 4.99, desc: 'Sweet or unsweet. Tell us in the notes.', set: 'tea' },
  { id: 'orange-juice', cat: 'drinks', name: 'Orange juice', price: 5.99, desc: 'Cold orange juice.', set: 'cold' },
  { id: 'milkshake', cat: 'drinks', name: 'Strawberry milkshake', price: 8.99, desc: 'Thick and creamy, with whipped cream.', set: 'shake' },
  { id: 'hot-chocolate', cat: 'drinks', name: 'Hot chocolate', price: 6.99, desc: 'Warm cocoa with marshmallows.', set: 'hot' },
  { id: 'coffee', cat: 'drinks', name: 'Coffee', price: 4.99, desc: 'Fresh hot coffee.', set: 'coffee' },
  { id: 'soda', cat: 'drinks', name: 'Soda can', price: 3.99, desc: 'A cold fizzy soda.', set: 'soda', fresh: false },
  { id: 'water', cat: 'drinks', name: 'Bottled water', price: 2.99, desc: 'Cold bottled water.', set: 'water', fresh: false },
  /* ---- Member exclusives: price = regular price, tiers = what Plan 1 (Sous Chef), Plan 2 (Head Chef) and Plan 3 (Executive Chef) members pay ---- */
  { id: 'tiramisu', cat: 'exclusive', name: 'Tiramisu, one piece', price: 12.00, tiers: [10, 7, 4], desc: 'Coffee-soaked layers with mascarpone cream and cocoa. One generous piece.', set: 'sweet' },
  { id: 'tiramisu-cake', cat: 'exclusive', name: 'Tiramisu, whole cake', price: 45.00, tiers: [40, 30, 17.99], desc: 'The whole tiramisu cake, made fresh. Serves 8 to 10.' },
  { id: 'mch-beef-wellington', cat: 'exclusive', name: 'Beef Wellington', price: 65.00, tiers: [50, 38, 19.99], desc: 'Tender beef fillet wrapped in mushroom duxelles and golden pastry, with red wine sauce.' },
  { id: 'mch-lobster-mac', cat: 'exclusive', name: 'Lobster mac and cheese', price: 50.00, tiers: [40, 30, 19.99], desc: 'Creamy baked macaroni with butter-poached lobster and a crisp crumb.' },
  { id: 'mch-surf-turf', cat: 'exclusive', name: 'Surf and turf', price: 79.99, tiers: [64, 48, 32], desc: 'Seared steak and a buttered lobster tail with potatoes and greens.' },
  { id: 'mch-wagyu-burger', cat: 'exclusive', name: 'Wagyu burger', price: 36.99, tiers: [29, 22, 15], desc: 'A thick wagyu beef patty, aged cheddar and caramelized onion on a toasted brioche bun.' },
  { id: 'mch-truffle-risotto', cat: 'exclusive', name: 'Truffle mushroom risotto', price: 34.99, tiers: [28, 21, 14], desc: 'Slow-stirred creamy risotto with wild mushrooms, parmesan and truffle.' },
  { id: 'mch-original-steak', cat: 'dinners', name: 'MCH Original Steak', price: 59.99, desc: 'Our signature steak, cooked how you like it and finished with garlic butter. Made by the MCH professional.', set: 'steak' },
  { id: 'ribeye-dinner', cat: 'dinners', name: 'Ribeye steak dinner', price: 55.99, desc: 'A thick ribeye cooked how you like it, with mashed potatoes and buttered corn.', set: 'steak' },
  { id: 'bbq-ribs', cat: 'dinners', name: 'BBQ ribs, full rack', price: 53.99, desc: 'A full rack of slow-cooked ribs with sticky BBQ sauce and two sides.', set: 'dinner' },
  { id: 'burger-feast', cat: 'dinners', name: 'Burger feast for 4', price: 56.99, desc: 'Four cheeseburgers with a big basket of fries. Feeds four.', set: 'dinner' },
  { id: 'sandwich-platter', cat: 'dinners', name: 'Party sandwich platter', price: 52.99, desc: 'A tray of mixed sandwiches cut into triangles. Feeds six.', set: 'dinner' },
  { id: 'taco-night', cat: 'dinners', name: 'Taco night for 4', price: 49.99, desc: 'A dozen tacos with rice, beans and toppings on the side. Feeds four.', set: 'dinner' },
  { id: 'family-lasagna', cat: 'dinners', name: 'Family lasagna tray', price: 48.99, desc: 'A big tray of lasagna with garlic bread. Feeds four.', set: 'dinner' },
  { id: 'roast-chicken', cat: 'dinners', name: 'Whole roast chicken dinner', price: 46.99, desc: 'A whole roast chicken with two sides. Feeds three or four.', set: 'dinner' },
  { id: 'shrimp-scampi', cat: 'dinners', name: 'Garlic butter shrimp pasta', price: 45.99, desc: 'Pasta with plenty of shrimp in garlic butter sauce.', set: 'dinner' },
  { id: 'spaghetti-tray', cat: 'dinners', name: 'Spaghetti and meatballs tray', price: 43.99, desc: 'A tray of spaghetti with homemade meatballs. Feeds four.', set: 'dinner' },
  { id: 'wings-24', cat: 'dinners', name: 'Chicken wings (24)', price: 43.99, desc: 'Two dozen wings in your favorite sauce, with dip.', set: 'wings' },
  { id: 'pizza-party', cat: 'dinners', name: 'Party pizza (large)', price: 42.99, desc: 'A large homemade pizza with your toppings. Cut in 12.', set: 'pizza' },
  { id: 'whole-cake', cat: 'dinners', name: 'Whole chocolate cake', price: 49.99, desc: 'A full chocolate cake, enough for a party of ten.', set: 'dinner' },
  { id: 'dessert-box', cat: 'dinners', name: 'Dessert box', price: 42.99, desc: 'Cupcakes, brownies and cookies in one box. About a dozen treats.', set: 'dinner' },
  { id: 'fried-chicken-bucket', cat: 'dinners', name: 'Fried chicken bucket (12 pieces)', price: 47.99, desc: 'Twelve pieces of crispy fried chicken with two sides. Feeds four.', set: 'dinner' },
  { id: 'salmon-dinner', cat: 'dinners', name: 'Pan-seared salmon dinner', price: 50.99, desc: 'Two salmon fillets with lemon butter and two sides.', set: 'dinner' },
  { id: 'soda-2l', cat: 'drinks', name: 'Soda, 2 liter', price: 8.99, desc: 'A big cold bottle to share. Pick your brand.', set: 'soda2', fresh: false },
  { id: 'soda-6', cat: 'drinks', name: 'Soda, 6 pack', price: 12.99, desc: 'Six cold cans. Pick your brand.', set: 'soda2', fresh: false },
  { id: 'beer', cat: 'drinks', name: 'Beer (bottle)', price: 7.99, desc: 'A cold bottle of beer. 21 and over only, ID checked at the door.', set: 'beer', fresh: false, alcohol: true },
  { id: 'beer-6', cat: 'drinks', name: 'Beer, 6 pack', price: 18.99, desc: 'Six cold bottles. 21 and over only, ID checked at the door.', set: 'beer', fresh: false, alcohol: true },
  { id: 'smoothie', cat: 'drinks', name: 'Fruit smoothie', price: 7.99, desc: 'Blended fresh fruit, thick and cold.', set: 'cold' },
  { id: 'iced-coffee', cat: 'drinks', name: 'Iced coffee', price: 5.99, desc: 'Cold brewed coffee over ice.', set: 'coffee' }
];
export const MENU = ALL_DISHES.filter(m => !HIDDEN.has(m.id));

const PHOTOS = {
  'grilled-cheese': 14941252,
  'turkey-sandwich': 8113035,
  'blt': 19202817,
  'ham-cheese': 17780276,
  'club': 19202827,
  'chicken-sandwich': 38895555,
  'pbj': 5419208,
  'cheeseburger': 19247562,
  'hamburger': 1556698,
  'hotdog': 4518639,
  'tacos': 5848703,
  'quesadilla': 13243944,
  'pizza-slice': 29605927,
  'nuggets': 10183543,
  'chicken-rice': 12916867,
  'fried-rice': 13425806,
  'tomato-soup': 17302314,
  'chicken-soup': 12077982,
  'spaghetti-meat': 6287520,
  'mac-cheese': 5107161,
  'butter-noodles': 725990,
  'alfredo': 11220208,
  'lasagna': 9650082,
  'eggs-toast': 34871731,
  'pancakes': 2280545,
  'breakfast-sandwich': 12261092,
  'omelette': 1437268,
  'french-toast': 8143760,
  'waffles': 7937375,
  'oatmeal': 4725747,
  'fries': 4109234,
  'salad': 1013518,
  'garlic-bread': 10337726,
  'onion-rings': 6941051,
  'mashed-potatoes': 30635680,
  'corn': 12242700,
  'choc-cake': 30128890,
  'vanilla-cake': 998238,
  'brownies': 2373520,
  'cookies': 1626668,
  'cupcake': 853005,
  'apple-pie': 15954374,
  'banana-bread': 4114141,
  'ice-cream': 16015237,
  'lemonade': 5507724,
  'iced-tea': 40594,
  'orange-juice': 3642,
  'milkshake': 18133821,
  'hot-chocolate': 7994278,
  'coffee': 544113,
  'soda': 8880742,
  'water': 113734,
  'ribeye-dinner': 6542787,
  'mch-original-steak': 6542787,
  'tiramisu-cake': 754954,
  'bbq-ribs': 8250702,
  'burger-feast': 39140403,
  'sandwich-platter': 31742775,
  'taco-night': 15434312,
  'family-lasagna': 4078163,
  'roast-chicken': 19259179,
  'shrimp-scampi': 2092906,
  'spaghetti-tray': 9617397,
  'wings-24': 32067295,
  'pizza-party': 8165423,
  'whole-cake': 24247232,
  'dessert-box': 17517693,
  'soda-2l': 4113669,
  'soda-6': 15205136,
  'beer': 5538222,
  'beer-6': 4620723,
  'philly-cheesesteak': 37624173,
  'tuna-melt': 9180209,
  'chicken-wrap': 9624298,
  'meatball-sub': 28396810,
  'chicken-tenders': 29653191,
  'fish-chips': 2213257,
  'nachos': 5211212,
  'burrito': 461198,
  'carbonara': 12116165,
  'baked-ziti': 11889305,
  'pesto-pasta': 4162492,
  'avocado-toast': 4109530,
  'bacon-eggs': 2961957,
  'mozzarella-sticks': 9650081,
  'waffle-fries': 5384838,
  'cheesecake': 1126359,
  'tiramisu': 754954,
  'donuts': 37220991,
  'cinnamon-roll': 4610166,
  'smoothie': 4736560,
  'iced-coffee': 28901490,
  'fried-chicken-bucket': 28638538,
  'salmon-dinner': 7627415
};
let LOWDATA = false; try { LOWDATA = JSON.parse(localStorage.getItem('mch_settings') || '{}').lowData === true; } catch (e) {}
const photoUrl = n => 'https://images.pexels.com/photos/' + n + '/pexels-photo-' + n + '.jpeg?auto=compress&cs=tinysrgb&w=640';

/* Every dish gets a picture from /img/menu/<id>.svg by default.
 * To use your own photo, upload it to the img/menu folder and add  img: '/img/menu/yourfile.jpg'  to the dish above. */
/* Sales tax added to food at checkout (not to delivery). Change this to your local rate, for example 0.0625 for 6.25%. */
export const TAX_RATE = 0.07;
/* Coupon codes: percent off the food (not delivery or tax). The checkout worker has the same list. */
export const COUPONS = { MCHVISITER439BEST: 25 };
/* member prices: the plan is saved on this phone when the member logs in */
export const PLAN_IDS = ['sous-chef', 'head-chef', 'executive-chef'];
export function planNow() { try { const m = JSON.parse(localStorage.getItem('mch_member') || 'null'); if (m && m.plan && (!m.until || Date.now() < m.until)) return PLAN_IDS.indexOf(m.plan); } catch (e) {} return -1; }
export const priceFor = (m, pi) => { if (pi === undefined) pi = planNow(); return m.tiers && pi >= 0 ? m.tiers[pi] : m.price; };
/* exclusives can be added to the cart only by members (and the owner, to test) */
export function canBuy(m) {
  if (!m || !m.tiers) return true;
  if (planNow() >= 0) return true;
  try { const u = JSON.parse(localStorage.getItem('mch_user') || 'null'); if (u && u.owner) return true; } catch (e) {}
  return false;
}
MENU.forEach(m => {
  m.fb = '/img/menu/' + m.id + '.svg';
  if (!m.img) m.img = (PHOTOS[m.id] && !LOWDATA) ? photoUrl(PHOTOS[m.id]) : m.fb;
  m.set = m.set || DEFAULT_SET[m.cat];
  m.groups = (SETS[m.set] || []).map(id => Object.assign({ id }, GROUPS[id]));
  m.canFresh = m.fresh !== false;
});
