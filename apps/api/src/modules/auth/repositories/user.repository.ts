import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import type { Model } from 'mongoose'
import { toUser } from '@/modules/auth/mappers/user.mapper'
import { USER_MODEL, type UserDocument } from '@/modules/auth/schemas/user.schema'
import type { User } from '@/modules/auth/types/user.types'

@Injectable()
class UserRepository {
  constructor(@InjectModel(USER_MODEL) private readonly model: Model<UserDocument>) {}

  async findById(id: string): Promise<User | null> {
    const document = await this.model.findById(id).lean()
    return document ? toUser(document) : null
  }

  async findByIds(ids: string[]): Promise<User[]> {
    const documents = await this.model.find({ _id: { $in: ids } }).lean()
    return documents.map(toUser)
  }

  async save(user: User): Promise<User> {
    const { id, ...fields } = user
    const document = await this.model.findByIdAndUpdate(id, fields, { upsert: true, returnDocument: 'after' }).lean()
    return toUser(document)
  }

  async delete(id: string): Promise<void> {
    await this.model.deleteOne({ _id: id })
  }
}

export { UserRepository }
