import { PAGE_SIZE } from '../consts';
export function pageCount(total: number) { return Math.max(1, Math.ceil(total / PAGE_SIZE)); }
export function slicePage<T>(items: T[], page: number) { return items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE); }
