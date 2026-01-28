import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function calculateAge(dateOfBirth: string, asOfDate?: Date): number {
  const dob = new Date(dateOfBirth)
  const today = asOfDate || new Date()
  let age = today.getFullYear() - dob.getFullYear()
  const monthDiff = today.getMonth() - dob.getMonth()

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--
  }

  return age
}

export function getAgeGroup(age: number): '5under' | '6to12' | '13to19' | 'adult' {
  if (age <= 5) return '5under'
  if (age <= 12) return '6to12'
  if (age <= 19) return '13to19'
  return 'adult'
}
