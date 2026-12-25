import { toObjectId } from '@/core/database/object-id'
import { digitsOf, phoneKeyOf } from '@/modules/leads/helpers/contact.helper'
import { NO_MILESTONES } from '@/modules/leads/helpers/stage-progress.helper'
import { Lead, type NewLead } from '@/modules/leads/entities/lead.entity'
import type { LeadDocument } from '@/modules/leads/schemas/lead.schema'

function toDocumentFields(lead: NewLead) {
  return {
    name: lead.name,
    company: lead.company,
    phone: lead.phone,
    phoneKey: phoneKeyOf(lead.phone),
    email: lead.email,
    city: lead.city,
    source: lead.source,
    campaign: lead.campaign,
    origin: lead.origin,
    valueCents: lead.valueCents,
    currency: lead.currency,
    ownerId: lead.ownerId,
    stageId: lead.stageId ? toObjectId(lead.stageId) : null,
    status: lead.status,
    attributes: lead.attributes,
    adClick: lead.adClick,
    searchText: searchTextOf(lead),
    milestones: lead.milestones,
    discard: lead.discard,
    updatedBy: lead.updatedBy,
  }
}

function toLead(document: LeadDocument) {
  return new Lead({
    id: document._id.toString(),
    crmId: document.crmId.toString(),
    name: document.name,
    company: document.company,
    phone: document.phone,
    email: document.email,
    city: document.city,
    source: document.source,
    campaign: document.campaign,
    origin: document.origin,
    valueCents: document.valueCents,
    currency: document.currency,
    ownerId: document.ownerId,
    stageId: document.stageId?.toString() ?? null,
    status: document.status,
    attributes: attributesOf(document.attributes ?? {}),
    adClick: adClickOf(document.adClick),
    milestones: { ...NO_MILESTONES, ...document.milestones },
    discard: discardOf(document.discard),
    createdBy: document.createdBy,
    updatedBy: document.updatedBy,
    createdAt: document.createdAt,
    updatedAt: document.updatedAt,
  })
}

function searchTextOf({ name, company, email, phone }: NewLead) {
  return [name, company, email, digitsOf(phone)].filter(Boolean).join(' ').toLowerCase()
}

function attributesOf(attributes: LeadDocument['attributes']): Record<string, string> {
  return attributes instanceof Map ? Object.fromEntries(attributes) : { ...attributes }
}

function adClickOf(adClick: LeadDocument['adClick']) {
  if (!adClick?.fbc && !adClick?.fbp) return null
  return { fbc: adClick.fbc ?? null, fbp: adClick.fbp ?? null }
}

function discardOf(discard: LeadDocument['discard']) {
  if (!discard?.category) return null
  return { category: discard.category, reason: discard.reason ?? null, discardedAt: discard.discardedAt }
}

export { toDocumentFields, toLead }
