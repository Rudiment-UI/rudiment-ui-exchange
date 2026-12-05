export type Currency = { code: string; name: string; flag: string }

/** Flag names are written out in full so `rudiment-ui-icons` finds and bundles them. */
const c = (code: string, name: string, flag: string): Currency => ({ code, name, flag })

/** Shown first in the picker, in this order (Figma: "Popular"). */
export const POPULAR = ['USD', 'EUR', 'GBP'] as const

/**
 * The 55 currencies the app offers. All are published daily by Frankfurter v2
 * (https://api.frankfurter.dev/v2/currencies); names follow the design's short forms.
 */
export const CURRENCIES: Currency[] = [
  c('USD', 'US Dollar', 'circle-flags:us'),
  c('EUR', 'Euro', 'circle-flags:eu'),
  c('GBP', 'British Pound', 'circle-flags:gb'),
  c('AED', 'UAE Dirham', 'circle-flags:ae'),
  c('ARS', 'Argentine Peso', 'circle-flags:ar'),
  c('AUD', 'Australian Dollar', 'circle-flags:au'),
  c('BDT', 'Bangladeshi Taka', 'circle-flags:bd'),
  c('BHD', 'Bahraini Dinar', 'circle-flags:bh'),
  c('BRL', 'Brazilian Real', 'circle-flags:br'),
  c('CAD', 'Canadian Dollar', 'circle-flags:ca'),
  c('CHF', 'Swiss Franc', 'circle-flags:ch'),
  c('CLP', 'Chilean Peso', 'circle-flags:cl'),
  c('CNY', 'Chinese Yuan', 'circle-flags:cn'),
  c('COP', 'Colombian Peso', 'circle-flags:co'),
  c('CZK', 'Czech Koruna', 'circle-flags:cz'),
  c('DKK', 'Danish Krone', 'circle-flags:dk'),
  c('EGP', 'Egyptian Pound', 'circle-flags:eg'),
  c('GHS', 'Ghanaian Cedi', 'circle-flags:gh'),
  c('HKD', 'Hong Kong Dollar', 'circle-flags:hk'),
  c('HUF', 'Hungarian Forint', 'circle-flags:hu'),
  c('IDR', 'Indonesian Rupiah', 'circle-flags:id'),
  c('ILS', 'Israeli Shekel', 'circle-flags:il'),
  c('INR', 'Indian Rupee', 'circle-flags:in'),
  c('ISK', 'Icelandic Króna', 'circle-flags:is'),
  c('JOD', 'Jordanian Dinar', 'circle-flags:jo'),
  c('JPY', 'Japanese Yen', 'circle-flags:jp'),
  c('KES', 'Kenyan Shilling', 'circle-flags:ke'),
  c('KRW', 'South Korean Won', 'circle-flags:kr'),
  c('KWD', 'Kuwaiti Dinar', 'circle-flags:kw'),
  c('KZT', 'Kazakhstani Tenge', 'circle-flags:kz'),
  c('LKR', 'Sri Lankan Rupee', 'circle-flags:lk'),
  c('MAD', 'Moroccan Dirham', 'circle-flags:ma'),
  c('MXN', 'Mexican Peso', 'circle-flags:mx'),
  c('MYR', 'Malaysian Ringgit', 'circle-flags:my'),
  c('NGN', 'Nigerian Naira', 'circle-flags:ng'),
  c('NOK', 'Norwegian Krone', 'circle-flags:no'),
  c('NPR', 'Nepalese Rupee', 'circle-flags:np'),
  c('NZD', 'New Zealand Dollar', 'circle-flags:nz'),
  c('OMR', 'Omani Rial', 'circle-flags:om'),
  c('PEN', 'Peruvian Sol', 'circle-flags:pe'),
  c('PHP', 'Philippine Peso', 'circle-flags:ph'),
  c('PKR', 'Pakistani Rupee', 'circle-flags:pk'),
  c('PLN', 'Polish Złoty', 'circle-flags:pl'),
  c('QAR', 'Qatari Riyal', 'circle-flags:qa'),
  c('RON', 'Romanian Leu', 'circle-flags:ro'),
  c('RSD', 'Serbian Dinar', 'circle-flags:rs'),
  c('SAR', 'Saudi Riyal', 'circle-flags:sa'),
  c('SEK', 'Swedish Krona', 'circle-flags:se'),
  c('SGD', 'Singapore Dollar', 'circle-flags:sg'),
  c('THB', 'Thai Baht', 'circle-flags:th'),
  c('TRY', 'Turkish Lira', 'circle-flags:tr'),
  c('TWD', 'Taiwan Dollar', 'circle-flags:tw'),
  c('UAH', 'Ukrainian Hryvnia', 'circle-flags:ua'),
  c('VND', 'Vietnamese Dong', 'circle-flags:vn'),
  c('ZAR', 'South African Rand', 'circle-flags:za'),
]

export const CURRENCY_CODES = CURRENCIES.map((x) => x.code)

const BY_CODE = new Map(CURRENCIES.map((x) => [x.code, x]))

export const getCurrency = (code: string): Currency | undefined => BY_CODE.get(code)

export const isCurrency = (code: unknown): code is string => typeof code === 'string' && BY_CODE.has(code)

/** Compare tab targets (Figma order). The send currency is skipped and the next fallback fills in. */
export const COMPARE_TARGETS = ['GBP', 'JPY', 'CHF', 'CAD', 'AUD', 'INR', 'CNY', 'BDT', 'EUR', 'USD']
export const COMPARE_COUNT = 8

/** Pairs in the scrolling markets strip. */
export const TICKER_PAIRS: [string, string][] = [
  ['EUR', 'USD'],
  ['USD', 'JPY'],
  ['GBP', 'USD'],
  ['USD', 'CHF'],
  ['EUR', 'GBP'],
  ['AUD', 'USD'],
  ['USD', 'CAD'],
  ['NZD', 'USD'],
  ['USD', 'CNY'],
  ['USD', 'INR'],
]
