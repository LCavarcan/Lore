const day = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short', year: 'numeric' })
const month = new Intl.DateTimeFormat('pt-BR', { month: 'long' })
const monthYear = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' })

export const formatDay = (iso: string) => day.format(new Date(iso))
export const formatMonthYear = (iso: string) => monthYear.format(new Date(iso))
export const currentMonth = (now = new Date()) => month.format(now)
