import { jsx as _jsx, Fragment as _Fragment } from "react/jsx-runtime";
const Skeleton = ({ className = 'h-12 w-full', count = 1, }) => (_jsx(_Fragment, { children: Array.from({ length: count }).map((_, i) => (_jsx("div", { className: `animate-pulse rounded bg-muted ${className} ${i > 0 ? 'mt-4' : ''}` }, i))) }));
export { Skeleton };
