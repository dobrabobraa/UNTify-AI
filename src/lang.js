// Interface languages, in the order of the parts of a 'ru|kz|en' string.
export const LANGS=['РУС','ҚАЗ','ENG']
export const LOCALES=['ru-RU','kk-KZ','en-GB']
const CODES=['ru','kk','en']
export function savedLang(){
 const k=+localStorage.langUNT
 return k>=0&&k<LANGS.length?k:0
}
export function saveLang(k){
 localStorage.langUNT=k
 document.documentElement.lang=CODES[k]
}
export const nextLang=k=>(k+1)%LANGS.length
