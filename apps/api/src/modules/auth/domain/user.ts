export interface UserProfile {
  email: string | null
  name: string | null
  imageUrl: string | null
}

export interface User extends UserProfile {
  id: string
  phone: string | null
  createdAt: Date
}
