/**
 * WhatsApp helpers shared by the tool pages
 */

// Builds an international number (digits only) from a country code and whatever the user typed.
// Handles "09876543210" (trunk zero) and numbers that already start with the country code.
export const buildNumber = (countryCode, raw) => {
    const cc = String(countryCode || '').replace(/\D/g, '');
    let digits = String(raw || '').replace(/\D/g, '').replace(/^0+/, '');
    if (cc && digits.length > 10 && digits.startsWith(cc)) return digits;
    return `${cc}${digits}`;
};

// A usable WhatsApp number is 8-15 digits including the country code (E.164)
export const isValidNumber = (digits) => /^\d{8,15}$/.test(digits);

// Without a number, WhatsApp lets the user pick who to send to
export const waLink = (number, text) => {
    const query = text ? `text=${encodeURIComponent(text)}` : '';
    return number
        ? `https://wa.me/${number}${query ? `?${query}` : ''}`
        : `https://api.whatsapp.com/send${query ? `?${query}` : ''}`;
};

export const openWhatsApp = (url) => {
    // "noopener" makes window.open return null even on success, so the result cannot be used to detect blockers
    window.open(url, '_blank', 'noopener,noreferrer');
};
