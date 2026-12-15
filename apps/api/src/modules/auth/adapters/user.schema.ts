import { Schema } from 'mongoose'

export const USER_MODEL = 'User'

export interface UserDocument {
  _id: string
  email: string | null
  name: string | null
  phone: string | null
  imageUrl: string | null
  createdAt: Date
}

export const UserSchema = new Schema<UserDocument>(
  {
    _id: { type: String, required: true },
    email: { type: String, default: null },
    name: { type: String, default: null },
    phone: { type: String, default: null },
    imageUrl: { type: String, default: null },
    createdAt: { type: Date, required: true },
  },
  { versionKey: false },
)
