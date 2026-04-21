export const formatPrice = (p) => {
    return `${Number(p).toFixed(2)} €`;
};
export const toNumber = (p) => {
    return typeof p === 'string' ? parseFloat(p) : p;
};
export const formatCurrency = formatPrice;
