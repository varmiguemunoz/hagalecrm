interface UserProfile {
  email: string | null
  name: string | null
  imageUrl: string | null
}

interface User extends UserProfile {
  id: string
  phone: string | null
  createdAt: Date
}

export type { User, UserProfile }
