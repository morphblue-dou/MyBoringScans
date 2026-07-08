export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
}

export function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / 1048576).toFixed(1) + ' MB';
}

// Mock OCR function
export function mockOCR(): string {
  const texts = [
    'Invoice #12345\nDate: January 15, 2026\nAmount: $1,250.00\nDescription: Professional services rendered\nPayment Due: February 15, 2026',
    'Passport\nType: P\nCountry: United States\nSurname: SMITH\nGiven Names: JOHN MICHAEL\nDate of Birth: 15 MAR 1985\nNationality: USA',
    'Meeting Notes\nQ1 Planning Session\nAttendees: J. Doe, M. Smith, A. Johnson\nAction Items:\n1. Review budget proposal\n2. Update project timeline\n3. Schedule follow-up',
    'Receipt\nStore: Whole Foods Market\nDate: 03/15/2026\nOrganic Apples    $4.99\nAlmond Milk       $5.49\nGranola           $3.99\nTax               $1.23\nTotal            $15.70',
    'Business Card\nJANE WILLIAMS\nSenior Product Manager\nTechCorp Inc.\nEmail: jane.williams@techcorp.com\nPhone: (555) 234-5678\nWeb: www.techcorp.com',
  ];
  return texts[Math.floor(Math.random() * texts.length)];
}
