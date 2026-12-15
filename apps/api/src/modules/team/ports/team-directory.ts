export const TEAM_DIRECTORY = Symbol('TeamDirectory')

export interface TeamPerson {
  id: string
  name: string | null
  email: string | null
  imageUrl: string | null
}

export interface TeamDirectory {
  findPeople(userIds: string[]): Promise<TeamPerson[]>
  findSignedInPerson(userId: string): Promise<TeamPerson>
}
