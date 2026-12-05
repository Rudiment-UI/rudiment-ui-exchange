export type ColorTheme = 'light' | 'dark' | 'system'

export const COLOR_KEY = 'fx-color-theme'
/** The Figma design is dark, so that's the default until the user picks another. */
export const DEFAULT_THEME: ColorTheme = 'dark'

/** Light = no data-theme, dark = "dark", system = "auto" (Rudiment's OS-following theme). */
export function applyTheme(theme: ColorTheme) {
  const root = document.documentElement
  if (theme === 'light') root.removeAttribute('data-theme')
  else root.setAttribute('data-theme', theme === 'dark' ? 'dark' : 'auto')
  try {
    localStorage.setItem(COLOR_KEY, theme)
  } catch {}
}

export function readStoredTheme(): ColorTheme {
  try {
    const value = localStorage.getItem(COLOR_KEY)
    if (value === 'light' || value === 'dark' || value === 'system') return value
  } catch {}
  return DEFAULT_THEME
}

/** Runs before first paint so the stored theme never flashes. Mirrors applyTheme. */
export const themeBootScript = `(function(){var r=document.documentElement;try{var c=localStorage.getItem('${COLOR_KEY}')||'${DEFAULT_THEME}';if(c==='light')r.removeAttribute('data-theme');else r.setAttribute('data-theme',c==='system'?'auto':'dark')}catch(e){r.setAttribute('data-theme','dark')}})()`
