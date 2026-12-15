export interface UserProfile {
  email: string | null
  name: string | null
  phone: string | null
  imageUrl: string | null
}

export interface User extends UserProfile {
  id: string
  createdAt: Date
}
