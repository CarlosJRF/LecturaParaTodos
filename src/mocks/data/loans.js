/**
 * Préstamos activos relativos a hoy (data-model.md):
 * loanDate = hoy − daysAgo; vence en (daysRequested − daysAgo) días.
 * Garantiza siempre 3 "por vencer", 2 "vencidos" y 6 "al día".
 */
export const loans = [
  { id: 'L01', userId: 'u01', isbn: '978-84-204-7183-9', daysAgo: 13, daysRequested: 14 },
  { id: 'L02', userId: 'u02', isbn: '978-84-204-7183-9', daysAgo: 2, daysRequested: 21 },
  { id: 'L03', userId: 'u03', isbn: '978-84-206-6565-8', daysAgo: 20, daysRequested: 14 },
  { id: 'L04', userId: 'u04', isbn: '978-987-566-928-4', daysAgo: 7, daysRequested: 7 },
  { id: 'L05', userId: 'u01', isbn: '978-987-566-928-4', daysAgo: 3, daysRequested: 14 },
  { id: 'L06', userId: 'u05', isbn: '978-84-9181-608-9', daysAgo: 5, daysRequested: 7 },
  { id: 'L07', userId: 'u06', isbn: '978-84-7888-719-4', daysAgo: 10, daysRequested: 10 },
  { id: 'L08', userId: 'u02', isbn: '978-84-7888-719-4', daysAgo: 4, daysRequested: 30 },
  { id: 'L09', userId: 'u03', isbn: '978-84-9793-005-5', daysAgo: 1, daysRequested: 14 },
  { id: 'L10', userId: 'u04', isbn: '978-84-204-1470-6', daysAgo: 16, daysRequested: 15 },
  { id: 'L11', userId: 'u05', isbn: '978-84-376-0418-3', daysAgo: 6, daysRequested: 21 },
]
