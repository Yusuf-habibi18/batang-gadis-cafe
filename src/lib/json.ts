/** JSON aman untuk disisipkan di dalam <script> (mencegah penutupan tag lebih awal). */
const ESCAPED_LT = String.fromCharCode(92) + 'u003c'; // backslash + u003c
export const safeJson = (value: unknown): string => JSON.stringify(value).replace(/</g, ESCAPED_LT);
