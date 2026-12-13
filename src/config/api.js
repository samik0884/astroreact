const PROD_API = 'https://astro' + '.megoobmen.work.gd';
export const API_BASE = import.meta.env.DEV ? '' : PROD_API;
export default API_BASE;
