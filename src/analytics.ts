const id = import.meta.env.PUBLIC_GA_MEASUREMENT_ID?.trim() ?? '';
const measurementId = /^G-[A-Z0-9]+$/.test(id) && !/^G-X+$/.test(id) ? id : '';
const container = import.meta.env.PUBLIC_GTM_CONTAINER_ID?.trim() ?? 'GTM-TSHZS3X3';
export const analyticsId = /^GTM-[A-Z0-9]+$/.test(container) ? container : measurementId;
