import { isRecord } from '@/api/apiEnvelope';
/** Texte affichable pour une ligne de recette (string API ou objet `RecipeIngredientLine`). */
export function formatRecipeIngredientLine(raw) {
    if (raw == null) {
        return '';
    }
    if (typeof raw === 'string' || typeof raw === 'number') {
        return String(raw);
    }
    if (!isRecord(raw)) {
        return '';
    }
    if (typeof raw.label === 'string' && raw.label.trim()) {
        return raw.label.trim();
    }
    const nested = raw.ingredient;
    let name = '';
    if (isRecord(nested)) {
        name =
            (typeof nested.name === 'string' && nested.name.trim()) ||
                (typeof nested.label === 'string' && nested.label.trim()) ||
                '';
    }
    const qty = raw.quantityNeeded ?? raw.quantity ?? raw.qty;
    const unit = typeof raw.unit === 'string' ? raw.unit.trim() : '';
    if (name && qty != null && qty !== '') {
        const qStr = typeof qty === 'number'
            ? Number.isInteger(qty)
                ? String(qty)
                : String(Math.round(qty * 1000) / 1000).replace(/\.?0+$/, '')
            : String(qty);
        return unit ? `${name} — ${qStr} ${unit}` : `${name} — ${qStr}`;
    }
    if (name) {
        return name;
    }
    if (typeof raw.name === 'string' && raw.name.trim()) {
        return raw.name.trim();
    }
    return 'Ingrédient';
}
export function recipeIngredientReactKey(raw, index) {
    if (isRecord(raw)) {
        const id = raw.ingredientId ?? raw.id;
        if (id != null) {
            return String(id);
        }
        const ing = raw.ingredient;
        if (isRecord(ing) && ing.id != null) {
            return String(ing.id);
        }
    }
    return `recipe-ing-${index}`;
}
