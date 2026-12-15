import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import type { Model } from 'mongoose'
import type { User } from '@/modules/auth/domain/user'
import type { UserRepository } from '@/modules/auth/ports/user.repository'
import { USER_MODEL, type UserDocument } from '@/modules/auth/adapters/user.schema'

@Injectable()
export class MongoUserRepository implements UserRepository {
  constructor(@InjectModel(USER_MODEL) private readonly model: Model<UserDocument>) {}

  async findById(id: string) {
    const document = await this.model.findById(id).lean()
    return document ? toUser(document) : null
  }

  async findByIds(ids: string[]) {
    const documents = await this.model.find({ _id: { $in: ids } }).lean()
    return documents.map(toUser)
  }

  async save(user: User) {
    const { id, ...fields } = user
    const document = await this.model.findByIdAndUpdate(id, fields, { upsert: true, returnDocument: 'after' }).lean()
    return toUser(document)
  }

  async delete(id: string) {
    await this.model.deleteOne({ _id: id })
  }
}

function toUser(document: UserDocument): User {
  const { _id, ...fields } = document
  return { id: _id, ...fields, phone: fields.phone ?? null }
}
