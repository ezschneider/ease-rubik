/** Decorative cartoon trophy with sparkles, in the same thick-outline style as the rest of the app. */
export function Trophy() {
  return (
    <svg className="trophy" viewBox="0 0 120 100" aria-hidden="true" focusable="false">
      <g fill="none" stroke="var(--color-ink)" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
        {/* handles */}
        <path d="M34 26H16c0 18 8 28 22 30" fill="var(--color-primary)" />
        <path d="M86 26h18c0 18-8 28-22 30" fill="var(--color-primary)" />
        {/* cup */}
        <path d="M32 14h56v22c0 18-12 30-28 30S32 54 32 36z" fill="var(--color-primary)" />
        {/* stem and base */}
        <path d="M54 66h12v12H54z" fill="var(--color-accent)" />
        <path d="M40 78h40v14H40z" fill="var(--color-accent)" />
        {/* happy face */}
        <path d="M50 34v4M70 34v4" />
        <path d="M52 46q8 7 16 0" />
      </g>
      <g fill="var(--color-primary)" stroke="var(--color-ink)" strokeWidth="3" strokeLinejoin="round">
        <path className="spark" d="M8 8l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" transform="translate(4 0)" />
        <path className="spark spark-2" d="M104 4l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" />
      </g>
    </svg>
  );
}
