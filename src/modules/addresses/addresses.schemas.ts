import { z } from 'zod';

const requiredTextField = (fieldName: string) => z.string().trim().min(1, `${fieldName} is required`);

const addressBodySchema = z.object({
  title: requiredTextField('Title'),
  zipCode: requiredTextField('Zip code'),
  street: requiredTextField('Street'),
  number: requiredTextField('Number'),
  complement: z.string().trim().optional(),
  neighborhood: requiredTextField('Neighborhood'),
  city: requiredTextField('City'),
  state: requiredTextField('State'),
  country: requiredTextField('Country'),
});

export const createAddressSchema = addressBodySchema;

export const updateAddressSchema = addressBodySchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  {
    message: 'At least one field must be provided',
  },
);

export const addressParamsSchema = z.object({
  id: z.string().uuid('Address id must be a valid UUID'),
});

export const listAddressesQuerySchema = z.object({
  search: z.preprocess(
    (value) => {
      if (typeof value === 'string' && value.trim().length === 0) {
        return undefined;
      }

      return value;
    },
    z.string().trim().min(1, 'Search must not be empty').optional(),
  ),
});

export type CreateAddressInput = z.infer<typeof createAddressSchema>;
export type UpdateAddressInput = z.infer<typeof updateAddressSchema>;
export type AddressParamsInput = z.infer<typeof addressParamsSchema>;
export type ListAddressesQueryInput = z.infer<typeof listAddressesQuerySchema>;
