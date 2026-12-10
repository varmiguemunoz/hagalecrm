export const ACTIVITY_DIRECTORY = Symbol('ActivityDirectory')

export interface ActivityDirectory {
  leadExists(crmId: string, leadId: string): Promise<boolean>
  leadNames(crmId: string, leadIds: string[]): Promise<Map<string, string>>
  memberIds(crmId: string): Promise<string[]>
  userNames(userIds: string[]): Promise<Map<string, string>>
}
