// Gera os sons fora da linha principal, para a luta não engasgar.
import { make } from './foley.js';
onmessage = e => { const [n, k] = e.data; let d = null; try { d = make(n, k); } catch (x) { console.error(n, x); } postMessage([n, k, d], d ? [d.buffer] : []); };
