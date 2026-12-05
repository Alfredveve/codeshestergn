export interface Link {
  label: string
  url: string
}

export interface Profile {
  brand: string
  category: string
  tagline: string
  summary: string
  mission: string
  founder: string
  contact: { phone: string; phone_display: string; whatsapp: string; whatsapp_display: string; hours: string }
  google: { listing_url: string; maps_url: string; reviews_count: number }
  location: { city: string; district: string; country: string }
  links: Link[]
  skills: string[]
}

export interface Service {
  slug: string
  title: string
  icon: string
  summary: string
  description: string
  features: string[]
  brands?: string[]
}

export interface Formation {
  slug: string
  title: string
  level: string
  format: string
  summary: string
  modules: string[]
  image: string
  image_alt: string
}

export interface Project {
  slug: string
  title: string
  summary: string
  stack: string[]
  repo_url: string
}

export interface ContactPayload {
  name: string
  email: string
  phone?: string
  subject: string
  message: string
  website?: string
}

export interface ContactResponse {
  id: string
  message: string
}

export type FieldErrors = Record<string, { message?: string }[]>
