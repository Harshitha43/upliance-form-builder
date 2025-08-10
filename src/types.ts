export type FieldType =
  | 'text'
  | 'number'
  | 'textarea'
  | 'select'
  | 'radio'
  | 'checkbox'
  | 'date';

export interface ValidationRules {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  email?: boolean;
  passwordRule?: boolean; // min 8 chars + at least one number
}

export interface DerivedField {
  parents: string[];
  formula: string;
}

export interface FieldConfig {
  id: string;
  type: FieldType;
  label: string;
  options?: string[];
  defaultValue?: any;
  validations?: ValidationRules;
  derived?: DerivedField | null;
}

export interface FormSchema {
  id: string;
  name?: string;
  createdAt?: string;
  fields: FieldConfig[];
}
