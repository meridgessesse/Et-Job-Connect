export const formatSalary = (job) => {
    if (!job) return 'Negotiable';
    const hasMin = job.salaryMin !== null && job.salaryMin !== undefined && job.salaryMin !== '';
    const hasMax = job.salaryMax !== null && job.salaryMax !== undefined && job.salaryMax !== '';

    if (!hasMin && !hasMax) {
        return 'Negotiable';
    }

    // Default to Ethiopian Birr (ETB) across the system unless explicitly set otherwise
    const rawCurrency = (job.salaryCurrency || 'ETB').toString().trim().toUpperCase();
    const currency = rawCurrency === 'USD' ? '$' : `${rawCurrency} `;
    const formatNum = (val) => Number(val).toLocaleString('en-ET');
    const periodSuffix = job.salaryPeriod
        ? (job.salaryPeriod.toString().toUpperCase() === 'YEARLY' ? ' / yr' : ' / mo')
        : '';

    if (hasMin && hasMax) {
        return `${currency}${formatNum(job.salaryMin)} - ${currency}${formatNum(job.salaryMax)}${periodSuffix}`;
    }
    if (hasMin) {
        return `From ${currency}${formatNum(job.salaryMin)}${periodSuffix}`;
    }
    return `Up to ${currency}${formatNum(job.salaryMax)}${periodSuffix}`;
};
