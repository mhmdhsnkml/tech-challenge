import { Type } from '@sinclair/typebox';

export const LocationCoreSchema = Type.Object({
  suburb: Type.String({ description: 'Suburb', examples: ['Collingwood'] }),
  state: Type.String({ description: 'State code', examples: ['VIC'] }),
  postcode: Type.String({ description: 'Postcode', examples: ['3066'] }),
  countryCode: Type.String({ description: 'ISO country code', examples: ['AU'] }),
});

export const LocationSchema = Type.Object({
  name: Type.String({ description: 'Location name (pickup or delivery)', examples: ['pickup', 'delivery'] }),
  address: Type.String({ description: 'Street address', examples: ['123 Smith St'] }),
  suburb: Type.String({ description: 'Suburb', examples: ['Collingwood'] }),
  state: Type.String({ description: 'State code', examples: ['VIC'] }),
  postcode: Type.String({ description: 'Postcode', examples: ['3066'] }),
  countryCode: Type.String({ description: 'ISO country code', examples: ['AU'] }),
  contactName: Type.String({ description: 'Contact person name', examples: ['John Doe'] }),
  phone: Type.String({ description: 'Contact phone number', examples: ['0412345678'] }),
});

export const ParcelSchema = Type.Object({
  weight: Type.Integer({ description: 'Weight in grams', examples: [2500] }),
  depth: Type.Integer({ description: 'Depth in cm', examples: [10] }),
  length: Type.Integer({ description: 'Length in cm', examples: [20] }),
  width: Type.Integer({ description: 'Width in cm', examples: [15] }),
});
