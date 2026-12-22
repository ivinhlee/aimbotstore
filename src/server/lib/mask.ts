export function maskPhone(phone: string): string {
  if (phone.length <= 6) {
    return "***";
  }

  return `${phone.slice(0, 3)}***${phone.slice(-3)}`;
}

export function maskEmail(email: string): string {
  const separator = email.indexOf("@");

  if (separator <= 0 || separator !== email.lastIndexOf("@") || separator === email.length - 1) {
    return "***";
  }

  return `${email[0]}***${email.slice(separator)}`;
}
