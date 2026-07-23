import mongoose, { Schema, Model } from 'mongoose';
import { ICompany } from '../interfaces';

const companySchema = new Schema<ICompany>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

companySchema.index({ name: 1 }, { unique: true });

export const Company: Model<ICompany> = mongoose.model<ICompany>('Company', companySchema);
