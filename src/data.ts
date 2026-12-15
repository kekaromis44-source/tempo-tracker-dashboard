import {
  addMonths,
  differenceInCalendarMonths,
  format,
  getDaysInMonth,
  parseISO,
  startOfMonth,
  subMonths,
} from 'date-fns';
import type { CategoryId, Subscription, Transaction } from './types';

export const NOW = new Date();
export const DEFAULT_MONTHLY_BUDGET = 3500;
export const PREVIOUS_QUARTER_SPEND = 8860;

// Kept as aliases so the demo dataset stays backwards compatible.
export const MONTHLY_BUDGET = DEFAULT_MONTHLY_BUDGET;

export const DEFAULT_CATEGORY_LIMITS: Partial<Record<CategoryId, number>> = {
  housing: 1600,
  food: 140,
  groceries: 320,
  transport: 140,
  leisure: 100,
};

export const CATEGORY_LIMITS = DEFAULT_CATEGORY_LIMITS;

export function getCategoryLimits(
  monthlyBudget: number,
): Partial<Record<CategoryId, number>> {
  const factor = monthlyBudget / DEFAULT_MONTHLY_BUDGET;
  const scaled: Partial<Record<CategoryId, number>> = {};

  (Object.keys(DEFAULT_CATEGORY_LIMITS) as CategoryId[]).forEach((category) => {
    const base = DEFAULT_CATEGORY_LIMITS[category];
    if (typeof base === 'number') {
      scaled[category] = Math.round(base * factor * 100) / 100;
    }
  });

  return scaled;
}

const currentMonthDay = NOW.getDate();

function isoForMonth(monthOffset: number, day: number): string {
  const base = startOfMonth(subMonths(NOW, monthOffset));
  const safeDay = Math.min(Math.max(day, 1), getDaysInMonth(base));
  return format(new Date(base.getFullYear(), base.getMonth(), safeDay), 'yyyy-MM-dd');
}

function isoDaysAgo(daysAgo: number): string {
  const day = Math.max(1, currentMonthDay - daysAgo);
  return isoForMonth(0, day);
}

function dayFromIso(date: string): number {
  return parseISO(date).getDate();
}

const currentDates = {
  rent: isoForMonth(0, 1),
  utilities: isoDaysAgo(12),
  wholeFoods: isoDaysAgo(12),
  netflix: isoDaysAgo(7),
  spotify: isoDaysAgo(6),
  apple: isoDaysAgo(6),
  icloud: isoDaysAgo(4),
  chatgpt: isoDaysAgo(4),
  equinox: isoDaysAgo(13),
  uber: isoDaysAgo(9),
  traderJoes: isoDaysAgo(8),
  sweetgreen: isoDaysAgo(5),
  shell: isoDaysAgo(3),
  nobu: isoDaysAgo(2),
  cvs: isoDaysAgo(2),
  amc: isoDaysAgo(1),
  wholeFoodsWeekend: isoDaysAgo(1),
  starbucks: isoDaysAgo(0),
};

export const initialTransactions: Transaction[] = [
  // Текущий месяц
  {
    id: 'tx-rent-now',
    merchant: 'Аренда квартиры',
    note: 'Апартаменты на Риверсайд',
    category: 'housing',
    account: 'debit',
    amount: 1450,
    date: currentDates.rent,
  },
  {
    id: 'tx-coned-now',
    merchant: 'Con Edison',
    note: 'Электричество и газ',
    category: 'housing',
    account: 'debit',
    amount: 142.6,
    date: currentDates.utilities,
  },
  {
    id: 'tx-wf-now',
    merchant: 'Whole Foods Market',
    note: 'Продукты на неделю',
    category: 'groceries',
    account: 'credit',
    amount: 128.42,
    date: currentDates.wholeFoods,
  },
  {
    id: 'tx-netflix-now',
    merchant: 'Netflix',
    note: 'Семейная подписка',
    category: 'subscriptions',
    account: 'credit',
    amount: 19.99,
    date: currentDates.netflix,
  },
  {
    id: 'tx-spotify-now',
    merchant: 'Spotify Premium',
    note: 'Premium Duo',
    category: 'subscriptions',
    account: 'credit',
    amount: 11.99,
    date: currentDates.spotify,
  },
  {
    id: 'tx-apple-now',
    merchant: 'Apple Store',
    note: 'AirPods Pro 2',
    category: 'shopping',
    account: 'credit',
    amount: 249,
    date: currentDates.apple,
    oneOff: true,
  },
  {
    id: 'tx-icloud-now',
    merchant: 'iCloud+',
    note: 'Хранилище 200 ГБ',
    category: 'subscriptions',
    account: 'debit',
    amount: 2.99,
    date: currentDates.icloud,
  },
  {
    id: 'tx-chatgpt-now',
    merchant: 'ChatGPT Plus',
    note: 'Подписка Plus',
    category: 'subscriptions',
    account: 'credit',
    amount: 20,
    date: currentDates.chatgpt,
  },
  {
    id: 'tx-equinox-now',
    merchant: 'Equinox',
    note: 'Членство в клубе',
    category: 'subscriptions',
    account: 'debit',
    amount: 89,
    date: currentDates.equinox,
  },
  {
    id: 'tx-uber-now',
    merchant: 'Uber',
    note: 'Поездка в офис',
    category: 'transport',
    account: 'credit',
    amount: 24.6,
    date: currentDates.uber,
  },
  {
    id: 'tx-trader-now',
    merchant: "Trader Joe's",
    note: 'Продукты и снеки',
    category: 'groceries',
    account: 'debit',
    amount: 89.15,
    date: currentDates.traderJoes,
  },
  {
    id: 'tx-sweetgreen-now',
    merchant: 'Sweetgreen',
    note: 'Обед с коллегами',
    category: 'food',
    account: 'debit',
    amount: 18.9,
    date: currentDates.sweetgreen,
  },
  {
    id: 'tx-shell-now',
    merchant: 'Shell',
    note: 'Заправка',
    category: 'transport',
    account: 'credit',
    amount: 52.3,
    date: currentDates.shell,
  },
  {
    id: 'tx-nobu-now',
    merchant: 'Nobu Sushi',
    note: 'Ужин с Мариной',
    category: 'food',
    account: 'credit',
    amount: 96.5,
    date: currentDates.nobu,
  },
  {
    id: 'tx-cvs-now',
    merchant: 'CVS Pharmacy',
    note: 'Витамины и аптека',
    category: 'health',
    account: 'cash',
    amount: 23.45,
    date: currentDates.cvs,
  },
  {
    id: 'tx-amc-now',
    merchant: 'AMC Theatres',
    note: 'Премьера фильма',
    category: 'leisure',
    account: 'credit',
    amount: 34,
    date: currentDates.amc,
  },
  {
    id: 'tx-wf-weekend-now',
    merchant: 'Whole Foods Market',
    note: 'Продукты на выходные',
    category: 'groceries',
    account: 'debit',
    amount: 72.4,
    date: currentDates.wholeFoodsWeekend,
  },
  {
    id: 'tx-starbucks-now',
    merchant: 'Starbucks',
    note: 'Утренний флэт уайт',
    category: 'food',
    account: 'debit',
    amount: 8.4,
    date: currentDates.starbucks,
  },

  // Прошлый месяц
  {
    id: 'tx-rent-prev',
    merchant: 'Аренда квартиры',
    note: 'Апартаменты на Риверсайд',
    category: 'housing',
    account: 'debit',
    amount: 1450,
    date: isoForMonth(1, 1),
  },
  {
    id: 'tx-coned-prev',
    merchant: 'Con Edison',
    note: 'Электричество и газ',
    category: 'housing',
    account: 'debit',
    amount: 128.4,
    date: isoForMonth(1, 2),
  },
  {
    id: 'tx-wf-prev',
    merchant: 'Whole Foods Market',
    note: 'Большая закупка',
    category: 'groceries',
    account: 'credit',
    amount: 164.8,
    date: isoForMonth(1, 4),
  },
  {
    id: 'tx-starbucks-prev',
    merchant: 'Starbucks',
    note: 'Кофе с собой',
    category: 'food',
    account: 'debit',
    amount: 9.8,
    date: isoForMonth(1, 5),
  },
  {
    id: 'tx-trader-prev',
    merchant: "Trader Joe's",
    note: 'Продукты и снеки',
    category: 'groceries',
    account: 'debit',
    amount: 102.35,
    date: isoForMonth(1, 5),
  },
  {
    id: 'tx-uber-prev',
    merchant: 'Uber',
    note: 'Домой после встречи',
    category: 'transport',
    account: 'credit',
    amount: 28.6,
    date: isoForMonth(1, 6),
  },
  {
    id: 'tx-netflix-prev',
    merchant: 'Netflix',
    note: 'Семейная подписка',
    category: 'subscriptions',
    account: 'credit',
    amount: 19.99,
    date: isoForMonth(1, 7),
  },
  {
    id: 'tx-spotify-prev',
    merchant: 'Spotify Premium',
    note: 'Premium Duo',
    category: 'subscriptions',
    account: 'credit',
    amount: 11.99,
    date: isoForMonth(1, 8),
  },
  {
    id: 'tx-zara-prev',
    merchant: 'Zara',
    note: 'Осенний гардероб',
    category: 'shopping',
    account: 'credit',
    amount: 189.9,
    date: isoForMonth(1, 9),
  },
  {
    id: 'tx-icloud-prev',
    merchant: 'iCloud+',
    note: 'Хранилище 200 ГБ',
    category: 'subscriptions',
    account: 'debit',
    amount: 2.99,
    date: isoForMonth(1, 9),
  },
  {
    id: 'tx-chatgpt-prev',
    merchant: 'ChatGPT Plus',
    note: 'Подписка Plus',
    category: 'subscriptions',
    account: 'credit',
    amount: 20,
    date: isoForMonth(1, 10),
  },
  {
    id: 'tx-equinox-prev',
    merchant: 'Equinox',
    note: 'Членство в клубе',
    category: 'subscriptions',
    account: 'debit',
    amount: 89,
    date: isoForMonth(1, 10),
  },
  {
    id: 'tx-nobu-prev',
    merchant: 'Nobu Sushi',
    note: 'Годовщина',
    category: 'food',
    account: 'credit',
    amount: 84.2,
    date: isoForMonth(1, 11),
  },
  {
    id: 'tx-shell-prev',
    merchant: 'Shell',
    note: 'Заправка',
    category: 'transport',
    account: 'credit',
    amount: 46.7,
    date: isoForMonth(1, 12),
  },
  {
    id: 'tx-amc-prev',
    merchant: 'AMC Theatres',
    note: 'Вечерний сеанс',
    category: 'leisure',
    account: 'credit',
    amount: 38,
    date: isoForMonth(1, 13),
  },
  {
    id: 'tx-nordstrom-prev',
    merchant: 'Nordstrom',
    note: 'Куртка на зиму',
    category: 'shopping',
    account: 'credit',
    amount: 289,
    date: isoForMonth(1, 13),
    oneOff: true,
  },
  {
    id: 'tx-wf-prev-2',
    merchant: 'Whole Foods Market',
    note: 'Продукты на выходные',
    category: 'groceries',
    account: 'debit',
    amount: 74.6,
    date: isoForMonth(1, 20),
  },
  {
    id: 'tx-apple-prev',
    merchant: 'Apple Store',
    note: 'Подарок сестре',
    category: 'shopping',
    account: 'credit',
    amount: 198,
    date: isoForMonth(1, 24),
    oneOff: true,
  },

  // Позапрошлый месяц
  {
    id: 'tx-rent-prev-2',
    merchant: 'Аренда квартиры',
    note: 'Апартаменты на Риверсайд',
    category: 'housing',
    account: 'debit',
    amount: 1450,
    date: isoForMonth(2, 1),
  },
  {
    id: 'tx-coned-prev-2',
    merchant: 'Con Edison',
    note: 'Электричество и газ',
    category: 'housing',
    account: 'debit',
    amount: 119.7,
    date: isoForMonth(2, 2),
  },
  {
    id: 'tx-wf-prev-2',
    merchant: 'Whole Foods Market',
    note: 'Продукты на неделю',
    category: 'groceries',
    account: 'credit',
    amount: 142.3,
    date: isoForMonth(2, 3),
  },
  {
    id: 'tx-trader-prev-2',
    merchant: "Trader Joe's",
    note: 'Продукты и снеки',
    category: 'groceries',
    account: 'debit',
    amount: 88.6,
    date: isoForMonth(2, 5),
  },
  {
    id: 'tx-uber-prev-2',
    merchant: 'Uber',
    note: 'Поездка в аэропорт',
    category: 'transport',
    account: 'credit',
    amount: 41.2,
    date: isoForMonth(2, 6),
  },
  {
    id: 'tx-netflix-prev-2',
    merchant: 'Netflix',
    note: 'Семейная подписка',
    category: 'subscriptions',
    account: 'credit',
    amount: 19.99,
    date: isoForMonth(2, 7),
  },
  {
    id: 'tx-spotify-prev-2',
    merchant: 'Spotify Premium',
    note: 'Premium Duo',
    category: 'subscriptions',
    account: 'credit',
    amount: 11.99,
    date: isoForMonth(2, 8),
  },
  {
    id: 'tx-chatgpt-prev-2',
    merchant: 'ChatGPT Plus',
    note: 'Подписка Plus',
    category: 'subscriptions',
    account: 'credit',
    amount: 20,
    date: isoForMonth(2, 9),
  },
  {
    id: 'tx-icloud-prev-2',
    merchant: 'iCloud+',
    note: 'Хранилище 200 ГБ',
    category: 'subscriptions',
    account: 'debit',
    amount: 2.99,
    date: isoForMonth(2, 9),
  },
  {
    id: 'tx-equinox-prev-2',
    merchant: 'Equinox',
    note: 'Членство в клубе',
    category: 'subscriptions',
    account: 'debit',
    amount: 89,
    date: isoForMonth(2, 10),
  },
  {
    id: 'tx-hudson-prev-2',
    merchant: 'Weekend in Hudson',
    note: 'Поездка на выходные',
    category: 'leisure',
    account: 'credit',
    amount: 287.4,
    date: isoForMonth(2, 12),
    oneOff: true,
  },
  {
    id: 'tx-uniqlo-prev-2',
    merchant: 'Uniqlo',
    note: 'Базовый гардероб',
    category: 'shopping',
    account: 'credit',
    amount: 123.9,
    date: isoForMonth(2, 13),
  },
  {
    id: 'tx-nobu-prev-2',
    merchant: 'Nobu Sushi',
    note: 'Ужин с друзьями',
    category: 'food',
    account: 'credit',
    amount: 92.1,
    date: isoForMonth(2, 14),
  },
  {
    id: 'tx-shell-prev-2',
    merchant: 'Shell',
    note: 'Заправка',
    category: 'transport',
    account: 'credit',
    amount: 51.2,
    date: isoForMonth(2, 18),
  },
  {
    id: 'tx-wf-prev-2-2',
    merchant: 'Whole Foods Market',
    note: 'Продукты на выходные',
    category: 'groceries',
    account: 'debit',
    amount: 91.8,
    date: isoForMonth(2, 22),
  },
  {
    id: 'tx-amazon-prev-2',
    merchant: 'Amazon',
    note: 'Мелочи для дома',
    category: 'shopping',
    account: 'debit',
    amount: 78.4,
    date: isoForMonth(2, 26),
  },
];

export const initialSubscriptions: Subscription[] = [
  {
    id: 'sub-netflix',
    name: 'Netflix',
    amount: 19.99,
    account: 'credit',
    billingDay: dayFromIso(currentDates.netflix),
  },
  {
    id: 'sub-spotify',
    name: 'Spotify Premium',
    amount: 11.99,
    account: 'credit',
    billingDay: dayFromIso(currentDates.spotify),
  },
  {
    id: 'sub-icloud',
    name: 'iCloud+',
    amount: 2.99,
    account: 'debit',
    billingDay: dayFromIso(currentDates.icloud),
  },
  {
    id: 'sub-chatgpt',
    name: 'ChatGPT Plus',
    amount: 20,
    account: 'credit',
    billingDay: dayFromIso(currentDates.chatgpt),
  },
  {
    id: 'sub-equinox',
    name: 'Equinox',
    amount: 89,
    account: 'debit',
    billingDay: dayFromIso(currentDates.equinox),
  },
];

function shiftIsoMonths(iso: string, months: number): string {
  if (months === 0) return iso;
  return format(addMonths(parseISO(iso), months), 'yyyy-MM-dd');
}

export function createDemoTransactions(base: Date = new Date()): Transaction[] {
  const monthShift = differenceInCalendarMonths(base, NOW);
  return initialTransactions.map((transaction) => ({
    ...transaction,
    date: shiftIsoMonths(transaction.date, monthShift),
  }));
}

export function createDemoSubscriptions(): Subscription[] {
  return initialSubscriptions.map((subscription) => ({ ...subscription }));
}

export function createDemoData(base: Date = new Date()): {
  transactions: Transaction[];
  subscriptions: Subscription[];
} {
  return {
    transactions: createDemoTransactions(base),
    subscriptions: createDemoSubscriptions(),
  };
}
