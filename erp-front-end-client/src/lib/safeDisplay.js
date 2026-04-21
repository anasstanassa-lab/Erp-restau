import { isRecord } from '@/api/apiEnvelope';
/** Évite « Objects are not valid as a React child » si l’API renvoie un objet à la place d’une chaîne. */
export function safeReactText(value) {
    if (value == null) {
        return '';
    }
    if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
        return String(value);
    }
    if (Array.isArray(value)) {
        return value
            .map((v) => safeReactText(v))
            .filter((s) => s.length > 0)
            .join(', ');
    }
    if (isRecord(value)) {
        const name = value.name ?? value.label ?? value.title;
        if (typeof name === 'string' && name.trim()) {
            return name.trim();
        }
    }
    return '';
}
/** Allergènes : chaînes ou objets `{ name, label }`. */
export function formatAllergensDisplay(allergens) {
    if (!allergens) {
        return '';
    }
    if (typeof allergens === 'string') {
        return allergens.trim();
    }
    if (!Array.isArray(allergens)) {
        return '';
    }
    const parts = [];
    for (const a of allergens) {
        const t = safeReactText(a);
        if (t) {
            parts.push(t);
        }
    }
    return parts.join(', ');
}
