import { z } from 'zod'
import { isoDateSchema } from './date.contract.js'
import { membershipSchema } from './membership.contract.js'
import { workspaceRefSchema } from './workspace.contract.js'

const INTERNATIONAL_PHONE = /^\+[1-9]\d{7,14}$/

export const phoneSchema = z.string().refine((phone) => INTERNATIONAL_PHONE.test(phone), {
  params: { reason: 'internationalPhone' },
})

export const updateMyPhoneSchema = z.object({
  phone: phoneSchema.nullable(),
})

export const currentUserSchema = z.object({
  id: z.string(),
  email: z.string().nullable(),
  name: z.string().nullable(),
  phone: z.string().nullable(),
  imageUrl: z.string().nullable(),
  createdAt: isoDateSchema,
})

export const meSchema = z.object({
  user: currentUserSchema,
  memberships: z.array(membershipSchema),
  lastContext: workspaceRefSchema.nullable(),
})

export type CurrentUser = z.infer<typeof currentUserSchema>
export type Me = z.infer<typeof meSchema>
export type UpdateMyPhone = z.infer<typeof updateMyPhoneSchema>
