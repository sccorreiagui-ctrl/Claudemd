import { SCHEMA_VERSION, STORAGE_KEYS } from "./storage";

/**
 * Script inline executado antes da pintura: aplica tema e movimento salvos para evitar "flash".
 * Sem preferência salva (ou com LocalStorage bloqueado) vale a preferência do dispositivo.
 */
export const themeScript = `(function(){try{var d=document.documentElement,t="system",m=null;
try{var r=localStorage.getItem(${JSON.stringify(STORAGE_KEYS.preferences)});if(r){var e=JSON.parse(r);if(e&&e.v===${SCHEMA_VERSION}&&e.d){if(e.d.theme==="light"||e.d.theme==="dark"||e.d.theme==="system")t=e.d.theme;if(typeof e.d.reducedMotion==="boolean")m=e.d.reducedMotion}}}catch(_){}
if(t==="system")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";
if(m===null)m=matchMedia("(prefers-reduced-motion: reduce)").matches;
d.dataset.theme=t;d.dataset.motion=m?"reduced":"full"}catch(_){}})();`;
