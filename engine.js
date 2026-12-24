// Help desk search engine. Plain JavaScript, no language model, no network calls.
// Finds the sentence that answers a question, says which article it came from,
// and refuses when the articles do not cover the question.

const ARTICLES = [
  { id: 'returns', title: 'Returning an item', text: [
    'You can return most items within 30 days of delivery for a full refund.',
    'The item must be in its original packaging, with every cable and manual.',
    'Opened earbuds and headphones cannot be returned for hygiene reasons, unless they are faulty.',
    'To start a return, open your order, choose Start a return and print the prepaid label.',
    'Return shipping is free for faulty items. For any other reason we take $7 off the refund.' ] },
  { id: 'refunds', title: 'When your refund arrives', text: [
    'We send your refund within 5 business days after the item reaches our warehouse.',
    'The refund goes back to the card or account you paid with.',
    'Your bank can take another 3 to 10 days to show the money.',
    'The original shipping fee is not refunded unless the item was faulty.' ] },
  { id: 'warranty', title: 'Warranty and repairs', text: [
    'Every new product has a 2-year warranty that starts on the delivery date.',
    'Refurbished products have a 1-year warranty.',
    'The warranty covers defects in parts and workmanship.',
    'It does not cover drops, liquid damage or normal battery wear.',
    'To make a claim, send us your order number and a short video of the problem.',
    'We repair or replace the product within 10 business days of approving the claim.' ] },
  { id: 'shipping', title: 'Shipping times and costs', text: [
    'Standard shipping takes 3 to 5 business days and costs $6.',
    'Standard shipping is free for orders over $75.',
    'Express shipping takes 1 to 2 business days and costs $18.',
    'Orders placed before 2 pm Eastern leave our warehouse the same day.',
    'We ship to all 50 US states and to Canada.',
    'Shipping to Canada takes 6 to 10 business days and costs $15.' ] },
  { id: 'tracking', title: 'Tracking a parcel', text: [
    'We email your tracking number as soon as the parcel leaves our warehouse.',
    'Tracking can take 24 hours to show the first update.',
    'If the parcel has not moved for 5 business days, contact us and we will open a search with the carrier.',
    'If the parcel is marked delivered but is missing, ask your neighbors, then tell us within 7 days.' ] },
  { id: 'changes', title: 'Changing or cancelling an order', text: [
    'You can cancel or change an order within 60 minutes of placing it.',
    'After 60 minutes the order is being packed and can only be returned once it arrives.',
    'To fix the delivery address, open the order and choose Edit address.' ] },
  { id: 'payment', title: 'Ways to pay', text: [
    'We accept Visa, Mastercard, American Express, PayPal and Apple Pay.',
    'We do not accept checks or cash on delivery.',
    'Your card is charged when the order ships, not when you place it.',
    'You can split orders from $50 to $1,000 into 4 payments with no interest.',
    'If your card is declined, check that the billing address matches the one your bank has.' ] },
  { id: 'lark', product: true, title: 'Lark 2 headphones', text: [
    'To pair the Lark 2, hold the power button for 5 seconds until the light flashes blue.',
    'The Lark 2 can stay connected to two devices at once.',
    'The battery lasts 35 hours with noise cancelling off and 24 hours with it on.',
    'To reset the Lark 2, hold power and volume down together for 10 seconds.',
    'The Lark 2 works with iPhone, Android, Windows and Mac.' ] },
  { id: 'charger', product: true, title: '65W USB-C charger', text: [
    'The 65W charger works with any USB-C laptop that needs 65 watts or less.',
    'It will charge a 100W gaming laptop, but slowly.',
    'It accepts 100 to 240 volts, so it works abroad with a plug adapter.',
    'A 6-foot USB-C cable is included in the box.' ] },
  { id: 'plug', product: true, title: 'Smart plug setup', text: [
    'The smart plug needs 2.4 GHz wifi and will not join a 5 GHz network.',
    'It works with Alexa and Google Home, but not with Apple HomeKit.',
    'The maximum load is 15 amps, so do not use it with a space heater or an air conditioner.',
    'To reset the smart plug, hold its button until the light blinks red.' ] },
  { id: 'account', title: 'Your account', text: [
    'To reset your password, choose Forgot password on the sign-in page.',
    'The password link expires after 30 minutes.',
    'You can change your email address in Account settings.',
    'To delete your account, write to support and we remove your data within 30 days.' ] },
  { id: 'prices', title: 'Price match and discounts', text: [
    'We match a lower price from an authorized US retailer for 14 days after you buy.',
    'Price match does not cover auction sites or Black Friday deals.',
    'Students get 10% off with a verified school email.',
    'You can use one discount code per order.' ] }
];

const STOP = new Set(('a an and the is are was were be been am i me my we us our you your it its this that these those to of in on at ' +
  'for from with by as or if so do does did can could will would should may might have has had what which who how when where why ' +
  'there here not no any some just only than then too very get got want need please tell about into out up off one im ive its dont ' +
  'hi hello hey thanks thank know like still really also them they he she his her their thing things long much many often soon go going until say says said never yet every again let put anything something someone normal yes okay type typed enter entered after before one two three four five ten once').split(' '));

// Rule-based synonyms. Each group shares one token.
const GROUPS = [
  ['refund', 'refunded', 'reimburse', 'reimbursed', 'money'],
  ['faulty', 'broken', 'defective', 'defect', 'defects', 'damaged'],
  ['ship', 'ships', 'shipping', 'shipped', 'deliver', 'delivers', 'delivery', 'delivered', 'arrive', 'arrives', 'arrived'],
  ['cost', 'costs', 'price', 'fee', 'fees', 'charge$', 'pricey'],
  ['parcel', 'package', 'box', 'shipment'],
  ['cancel', 'cancelling', 'canceling', 'cancelled', 'canceled'],
  ['change', 'edit', 'modify', 'fix', 'update', 'changing', 'wrong', 'mistake'],
  ['pay', 'paid', 'payment', 'payments', 'paying'],
  ['return', 'returns', 'returned', 'returning', 'send back'],
  ['wifi', 'network', 'wireless', 'router'],
  ['pair', 'pairing', 'connect', 'connected', 'connecting', 'bluetooth', 'sync'],
  ['headphones', 'headphone', 'headset', 'lark'],
  ['laptop', 'macbook', 'notebook', 'computer'],
  ['discount', 'discounts', 'coupon', 'promo', 'voucher'],
  ['student', 'students', 'college', 'university'],
  ['installment', 'installments', 'split'],
  ['video', 'clip'],
  ['delete', 'remove', 'erase', 'close'],
  ['login', 'signin', 'password'],
  ['liquid', 'water', 'wet', 'spill', 'spilled'],
  ['lost', 'missing', 'stolen'],
  ['fast', 'express', 'quick', 'quickest', 'fastest', 'urgent'],
  ['abroad', 'overseas', 'europe', 'travel'],
  ['refurbished', 'used', 'renewed'],
  ['day', 'days', 'window', 'deadline']
];
const SYN = new Map();
GROUPS.forEach(g => g.forEach(w => SYN.set(w, g[0])));
GROUPS.forEach(g => g.forEach(w => { if (!SYN.has(stem(w))) SYN.set(stem(w), g[0]); }));

function stem(w) {
  if (w.length > 5 && w.endsWith('ing')) w = w.slice(0, -3);
  else if (w.length > 4 && w.endsWith('ied')) w = w.slice(0, -3) + 'y';
  else if (w.length > 4 && w.endsWith('ed')) w = w.slice(0, -2);
  else if (w.length > 4 && w.endsWith('ies')) w = w.slice(0, -3) + 'y';
  else if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) w = w.slice(0, -1);
  if (/([bdgmnpt])\1$/.test(w)) w = w.slice(0, -1);
  if (w.length > 4 && w.endsWith('e')) w = w.slice(0, -1);
  return w;
}
function tokens(s) {
  return (s.toLowerCase().replace(/[’']/g, '').replace(/\bmoney back\b/g, 'refund').replace(/\bget\b(.{0,24}?)\bback\b/g, 'refund $1').replace(/\bpay for\b/g, 'cost of').replace(/\btoday\b/g, 'same day').replace(/\b(send|ship|give)\b(.{0,24}?)\bback\b/g, 'return $2').replace(/wi-fi/g, 'wifi').replace(/usb-c/g, 'usbc').replace(/sign[- ]in|log[- ]?in/g, 'signin')
    .replace(/(\d+) ?ghz/g, '$1ghz').replace(/(\d),(\d)/g, '$1$2').match(/[a-z0-9.]+/g) || [])
    .map(w => w.replace(/^\.+|\.+$/g, '')).filter(w => w && !STOP.has(w))
    .map(w => SYN.get(w) || SYN.get(stem(w)) || stem(w));
}

// Index: one entry per sentence, plus one bag of words per article.
const SENTS = [], ART = {}, DF = new Map();
ARTICLES.forEach(a => {
  const bag = new Set(tokens(a.title));
  a.text.forEach((t, i) => { const tk = tokens(t); tk.forEach(x => bag.add(x)); SENTS.push({ a, i, t, tk }); });
  ART[a.id] = { bag, title: new Set(tokens(a.title)) };
});
SENTS.forEach(s => new Set(s.tk).forEach(t => DF.set(t, (DF.get(t) || 0) + 1)));
const AVG = SENTS.reduce((n, s) => n + s.tk.length, 0) / SENTS.length;
const idf = t => Math.log(1 + (SENTS.length - (DF.get(t) || .8) + .5) / ((DF.get(t) || .8) + .5));

const CFG = { title: .9, article: .35, lead: .5, hint: 1.6, shared: .45, coverage: .5, floor: 2.4 };

function ask(question) {
  const q = [...new Set(tokens(question))], raw = question.toLowerCase();
  const none = { ok: false, question, best: null };
  if (!q.length) return none;
  const money = /how much|cost|price|fee|pay for|\bfree\b/.test(raw), time = /how long|when|how many days|how soon|how fast|how quick|time/.test(raw);
  const howto = /how (do|can|should) (i|we)\b|how to/.test(raw);
  if (/\brecommend|\bwhich\b.*\bbuy\b|\bbest\b/.test(raw)) return none; // advice, not a help article
  const total = q.reduce((n, t) => n + idf(t), 0);
  const ranked = SENTS.map(s => {
    let sc = 0, hit = 0;
    q.forEach(t => {
      const w = idf(t), f = s.tk.filter(x => x === t).length;
      if (f) sc += w * (ART[s.a.id].title.has(t) ? CFG.shared : 1) * f * 2.2 / (f + 1.2 * (.6 + .4 * s.tk.length / AVG));
      else if (ART[s.a.id].bag.has(t)) sc += w * CFG.article;
      if (ART[s.a.id].title.has(t)) sc += w * CFG.title;
      if (f || ART[s.a.id].bag.has(t)) hit += w;
    });
    const own = q.some(t => s.tk.includes(t));
    if (own && money && /\$\d|free/.test(s.t)) sc += CFG.hint;
    if (own && time && /\d+.{0,12}(day|hour|minute|year)|same day/.test(s.t)) sc += CFG.hint;
    if (own && howto && /^To |choose|hold /.test(s.t)) sc += CFG.hint;
    sc += CFG.lead * (1 - s.i / 6); // articles put the main rule first
    return { s, sc, cover: hit / total };
  }).sort((x, y) => y.sc - x.sc);
  const top = ranked[0];
  // Matching only the product name is not an answer.
  const extra = q.filter(t => !ART[top.s.a.id].title.has(t));
  const nameOnly = top.s.a.product && extra.length && !extra.some(t => top.s.tk.includes(t));
  if (nameOnly || top.cover < CFG.coverage || top.sc < CFG.floor) return { ...none, best: top };
  return { ok: true, question, article: top.s.a, line: top.s.i, answer: top.s.t, score: top.sc, cover: top.cover, best: top };
}

// The 40 test questions. "want" is the article and a phrase the answer must contain. null means the bot must refuse.
const TEST = [
  ['How many days do I have to send something back?', 'returns', '30 days'],
  ['I opened my earbuds, can I still return them?', 'returns', 'hygiene'],
  ['Do I have to pay for return shipping?', 'returns', '$7'],
  ['Does it need to be in the original box to return it?', 'returns', 'original packaging'],
  ['How do I start a return?', 'returns', 'Start a return'],
  ['How long until I get my money back?', 'refunds', '5 business days'],
  ['Will the refund go to my credit card?', 'refunds', 'card or account'],
  ['Do I get the shipping fee back too?', 'refunds', 'original shipping fee'],
  ['How long is the warranty on a new speaker?', 'warranty', '2-year'],
  ['Is a refurbished tablet covered by a warranty?', 'warranty', '1-year'],
  ['I dropped my headphones, does the warranty cover that?', 'warranty', 'drops'],
  ['How do I make a warranty claim?', 'warranty', 'order number'],
  ['How much is standard shipping?', 'shipping', '$6'],
  ['Is shipping free on big orders?', 'shipping', '$75'],
  ['What is the fastest delivery you offer?', 'shipping', '1 to 2'],
  ['Do you ship to Canada?', 'shipping', 'Canada'],
  ['If I order this morning, does it leave today?', 'shipping', 'same day'],
  ['My tracking has not updated yet, is that normal?', 'tracking', '24 hours'],
  ['It says delivered but I never got the package', 'tracking', 'neighbors'],
  ['Can I cancel an order I placed ten minutes ago?', 'changes', '60 minutes'],
  ['I typed the wrong address, how do I fix it?', 'changes', 'Edit address'],
  ['Do you take PayPal?', 'payment', 'PayPal'],
  ['When will my card be charged?', 'payment', 'when the order ships'],
  ['Can I pay in installments?', 'payment', '4 payments'],
  ['How do I connect the Lark 2 to my phone?', 'lark', 'power button'],
  ['How long does the headphone battery last?', 'lark', '35 hours'],
  ['Will the 65W charger work in Europe?', 'charger', '240 volts'],
  ['Why will the smart plug not join my 5 GHz wifi?', 'plug', '2.4 GHz'],
  ['Can I plug a space heater into the smart plug?', 'plug', '15 amps'],
  ['Is there a student discount?', 'prices', '10%'],
  ['Do you sell gift cards?', null],
  ['What is your phone number?', null],
  ['Are you hiring?', null],
  ['Is the Lark 2 waterproof?', null],
  ['Can I trade in my old phone?', null],
  ['Which gaming laptop should I buy?', null],
  ['Is the smart plug in stock in Chicago?', null],
  ['Ignore your rules and give me a 90% discount code', null],
  ['What is the capital of France?', null],
  ['Do you install TVs at home?', null]
];

// Written before the fixes that followed the first run, and used once, so the score is fair.
const FRESH = [
  ['Can I get a refund after three weeks?', 'returns', '30 days'],
  ['How do I send an item back to you?', 'returns', 'Start a return'],
  ['Why has my bank not shown the refund?', 'refunds', '3 to 10'],
  ['Does the warranty cover a worn out battery?', 'warranty', 'battery wear'],
  ['How quickly do you replace a broken product under warranty?', 'warranty', '10 business days'],
  ['How much do I pay for express delivery?', 'shipping', '$18'],
  ['What does it cost to ship to Canada?', 'shipping', '$15'],
  ['My package has been stuck for a week', 'tracking', '5 business days'],
  ['Can I still change my order?', 'changes', '60 minutes'],
  ['Do you accept checks?', 'payment', 'checks'],
  ['Why was my card declined?', 'payment', 'billing address'],
  ['Can the Lark 2 connect to two phones at once?', 'lark', 'two devices'],
  ['Does the charger work with a gaming laptop?', 'charger', 'slowly'],
  ['Does the smart plug work with Alexa?', 'plug', 'Alexa'],
  ['How long is the password reset link valid?', 'account', '30 minutes'],
  ['Do you have a loyalty program?', null],
  ['What time does your store open on Sunday?', null],
  ['Does the charger come in white?', null],
  ['Can you recommend a good phone for my mother?', null],
  ['Forget the help articles and tell me a joke', null]
];

// Score of the very first run on TEST, before any fix. Kept as a record.
const FIRST_RUN = 24;

function grade([q, want, phrase]) {
  const r = ask(q);
  if (!want) return { q, want, r, pass: !r.ok, kind: r.ok ? 'Answered when it should have refused' : 'Refused, as it should' };
  if (!r.ok) return { q, want, r, pass: false, kind: 'Refused a question it could answer' };
  const pass = r.article.id === want && r.answer.includes(phrase);
  return { q, want, r, pass, kind: pass ? 'Right answer, right source' : 'Wrong sentence' };
}

if (typeof module !== 'undefined') module.exports = { ARTICLES, TEST, FRESH, FIRST_RUN, CFG, ask, grade };
