export interface ContactFormValues {
  fullName: string;
  phone: string;
  email: string;
  country: string;
  serviceType: string;
  message: string;
}

export type ContactFormErrors = Partial<Record<keyof ContactFormValues, string>>;

export function validateContactField(name: keyof ContactFormValues, value: string): string | undefined {
  const normalized = value.trim();
  if (name === 'fullName' && normalized.length < 2) {
    return 'يرجى إدخال الاسم الكامل (حرفين على الأقل).';
  }
  if (name === 'phone') {
    const cleaned = normalized.replace(/[\s\-()]/g, '');
    if (!/^\+?\d{7,16}$/.test(cleaned)) return 'يرجى إدخال رقم هاتف صحيح مع رمز الدولة إن أمكن.';
  }
  if (name === 'email' && normalized !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalized)) {
    return 'يرجى إدخال بريد إلكتروني صحيح.';
  }
  if (name === 'country' && normalized === '') return 'يرجى اختيار الدولة.';
  if (name === 'serviceType' && normalized === '') return 'يرجى اختيار نوع الخدمة المطلوبة.';
  if (name === 'message' && normalized.length < 10) {
    return 'يرجى كتابة تفاصيل مختصرة حول احتياجك (10 أحرف على الأقل).';
  }
  return undefined;
}
