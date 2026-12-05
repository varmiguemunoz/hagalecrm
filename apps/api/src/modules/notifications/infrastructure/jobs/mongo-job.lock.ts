import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import type { Model } from 'mongoose'
import { JOB_LOCK_MODEL, type JobLockDocument } from '../persistence/notification.schemas'

const DUPLICATE_KEY = 11000

@Injectable()
export class MongoJobLock {
  constructor(@InjectModel(JOB_LOCK_MODEL) private readonly model: Model<JobLockDocument>) {}

  async acquire(name: string, holdMs: number, now = new Date()) {
    try {
      const lock = await this.model
        .findOneAndUpdate(
          { _id: name, lockedUntil: { $lte: now } },
          { $set: { lockedUntil: new Date(now.getTime() + holdMs) } },
          { upsert: true, new: true },
        )
        .lean()
      return lock !== null
    } catch (error) {
      if (isDuplicateKey(error)) return false
      throw error
    }
  }

  async release(name: string) {
    await this.model.updateOne({ _id: name }, { $set: { lockedUntil: new Date(0) } })
  }

  async lastRunKey(name: string) {
    return (await this.model.findById(name).lean())?.lastRunKey ?? null
  }

  async saveRunKey(name: string, runKey: string) {
    await this.model.updateOne({ _id: name }, { $set: { lastRunKey: runKey } })
  }
}

function isDuplicateKey(error: unknown) {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === DUPLICATE_KEY
}
