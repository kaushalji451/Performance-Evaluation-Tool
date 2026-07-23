import { Company } from '../models';
import { ICompany } from '../interfaces';

export class CompanyRepository {
  async findById(id: string): Promise<ICompany | null> {
    return Company.findById(id) as Promise<ICompany | null>;
  }

  async findByName(name: string): Promise<ICompany | null> {
    return Company.findOne({ name }) as Promise<ICompany | null>;
  }

  async create(data: { name: string }): Promise<ICompany> {
    const doc = await Company.create(data);
    return doc.toObject() as unknown as ICompany;
  }

  async findAll(): Promise<ICompany[]> {
    return Company.find() as unknown as Promise<ICompany[]>;
  }
}
