import { z } from 'zod'
import { isoDateSchema } from './date.contract.js'
import { membershipSchema } from './membership.contract.js'
import { workspaceRefSchema } from './workspace.contract.js'

export const phoneSchema = z.string().regex(/^\+[1-9]\d{7,14}$/, 'Use the international format, for example +573001234567')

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
