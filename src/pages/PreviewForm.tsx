import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import type { FieldConfig } from '../types';
import {
  Box,
  Button,
  TextField,
  Select,
  MenuItem,
  FormControlLabel,
  Checkbox,
  RadioGroup,
  Radio,
  Typography,
  FormHelperText,
} from '@mui/material';

// Utility to validate single field by validation rules:
function validateField(value: any, field: FieldConfig): string | null {
  const { validations } = field;
  if (!validations) return null;
  const val = value;

  // Required (Not empty)
  if (validations.required) {
    if (
      val === undefined ||
      val === null ||
      (typeof val === 'string' && val.trim() === '') ||
      (Array.isArray(val) && val.length === 0)
    ) {
      return 'This field is required';
    }
  }

  // Min length
  if (validations.minLength !== undefined && val) {
    if (typeof val === 'string' && val.length < validations.minLength) {
      return `Minimum length is ${validations.minLength}`;
    }
  }

  // Max length
  if (validations.maxLength !== undefined && val) {
    if (typeof val === 'string' && val.length > validations.maxLength) {
      return `Maximum length is ${validations.maxLength}`;
    }
  }

  // Email format
  if (validations.email && val) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (typeof val === 'string' && !emailRegex.test(val)) {
      return 'Invalid email format';
    }
  }

  // Password rule: min 8 chars + one number
  if (validations.passwordRule && val) {
    const passRegex = /^(?=.*\d).{8,}$/;
    if (typeof val === 'string' && !passRegex.test(val)) {
      return 'Password must be at least 8 chars and contain a number';
    }
  }

  return null;
}

// Evaluate derived formula for a field, replacing {{fieldId}} with values
function evaluateDerivedFormula(formula: string, values: Record<string, any>): any {
  try {
    // Replace {{fieldId}} placeholders with actual values (quote strings) ({{02bb6ee0-e255-455d-8acf-194ace71f4f2}})
    let expr = formula.replace(/{{(.*?)}}/g, (_, fieldId) => {
      const v = values[fieldId.trim()];
      return typeof v === 'string' ? `"${v}"` : v ?? 0;
    });

    //  only simple math is supported
    const func = new Function(`return (${expr});`);
    return func();
  } catch (e) {
    return `Error in formula`;
  }
}

export default function PreviewForm() {
  const form = useSelector((state: RootState) => state.forms.currentForm);
//   const dispatch = useDispatch();

  // Store field values in local state for controlled inputs
  const [values, setValues] = useState<Record<string, any>>(() => {
    const initial: Record<string, any> = {};
    form.fields.forEach((f) => {
      initial[f.id] = f.defaultValue ?? (f.type === 'checkbox' ? [] : '');
    });
    return initial;
  });

  const [errors, setErrors] = useState<Record<string, string | null>>({});

  // Update controlled field value
  const handleChange = (field: FieldConfig, val: any) => {
    setValues((prev) => ({ ...prev, [field.id]: val }));

    // Re-validate on change
    const e = validateField(val, field);
    setErrors((prev) => ({ ...prev, [field.id]: e }));
  };

  // Compute all derived fields when values change
  useEffect(() => {
    const derivedUpdates: Record<string, any> = {};
    form.fields.forEach((field) => {
      if (field.derived) {
        const computed = evaluateDerivedFormula(field.derived.formula, values);
        derivedUpdates[field.id] = computed;
      }
    });
    if (Object.keys(derivedUpdates).length > 0) {
      setValues((prev) => ({ ...prev, ...derivedUpdates }));
    }
  }, [values, form.fields]);

  // Validate all fields on submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string | null> = {};
    form.fields.forEach((field) => {
      // Skip derived fields validation (usually read-only)
      if (field.derived) {
        newErrors[field.id] = null;
      } else {
        newErrors[field.id] = validateField(values[field.id], field);
      }
    });
    setErrors(newErrors);
    const hasError = Object.values(newErrors).some((v) => v != null);
    if (!hasError) {
      alert('Form submitted successfully!\n' + JSON.stringify(values, null, 2));
    }
  };

  if (form.fields.length === 0) return <Typography sx={{ p: 2 }}>No form fields to preview.</Typography>;

  return (
    <Box maxWidth={700} mx="auto" p={3}>
      <Typography variant="h4" gutterBottom>
        Preview Form: {form.name || 'Untitled'}
      </Typography>
      <form onSubmit={handleSubmit}>
        {form.fields.map((field) => {
          // Render derived fields read-only
          if (field.derived) {
            return (
              <Box key={field.id} mb={2}>
                <Typography>
                  <strong>{field.label} (Derived):</strong> {values[field.id]?.toString() || ''}
                </Typography>
              </Box>
            );
          }

          // Render normal fields according to type
          switch (field.type) {
            case 'text':
            case 'number':
            case 'date':
              return (
                <TextField
                  key={field.id}
                  label={ field.type === 'date' ? '' : field.label}
                  type={field.type}
                  value={values[field.id] ?? ''}
                  onChange={(e) =>
                    handleChange(field, field.type === 'number' ? Number(e.target.value) : e.target.value)
                  }
                  error={!!errors[field.id]}
                  helperText={errors[field.id] || ' '}
                  fullWidth
                  margin="normal"
                />
              );
            case 'textarea':
              return (
                <TextField
                  key={field.id}
                  label={field.label}
                  value={values[field.id] ?? ''}
                  multiline
                  rows={4}
                  onChange={(e) => handleChange(field, e.target.value)}
                  error={!!errors[field.id]}
                  helperText={errors[field.id] || ' '}
                  fullWidth
                  margin="normal"
                />
              );
            case 'select':
              return (
                <Box key={field.id} marginY={2}>
                  <Typography>{field.label}</Typography>
                  <Select
                    fullWidth
                    value={values[field.id] ?? ''}
                    onChange={(e) => handleChange(field, e.target.value)}
                    error={!!errors[field.id]}
                  >
                    <MenuItem value="">
                      <em>None</em>
                    </MenuItem>
                    {field.options?.map((opt) => (
                      <MenuItem key={opt} value={opt}>
                        {opt}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors[field.id] && <FormHelperText error>{errors[field.id]}</FormHelperText>}
                </Box>
              );
            case 'radio':
              return (
                <Box key={field.id} marginY={2}>
                  <Typography>{field.label}</Typography>
                  <RadioGroup
                    value={values[field.id] ?? ''}
                    onChange={(e) => handleChange(field, e.target.value)}
                  >
                    {field.options?.map((opt) => (
                      <FormControlLabel key={opt} value={opt} control={<Radio />} label={opt} />
                    ))}
                  </RadioGroup>
                  {errors[field.id] && <FormHelperText error>{errors[field.id]}</FormHelperText>}
                </Box>
              );
            case 'checkbox':
              return (
                <Box key={field.id} marginY={2}>
                  <Typography>{field.label}</Typography>
                  {field.options?.map((opt) => {
                    const checked = Array.isArray(values[field.id]) && values[field.id].includes(opt);
                    const handleCheckChange = (e: React.ChangeEvent<HTMLInputElement>) => {
                      let newVal = Array.isArray(values[field.id]) ? [...values[field.id]] : [];
                      if (e.target.checked) {
                        if (!newVal.includes(opt)) newVal.push(opt);
                      } else {
                        newVal = newVal.filter((v) => v !== opt);
                      }
                      handleChange(field, newVal);
                    };
                    return (
                      <FormControlLabel
                        key={opt}
                        label={opt}
                        control={<Checkbox checked={checked} onChange={handleCheckChange} />}
                      />
                    );
                  })}
                  {errors[field.id] && <FormHelperText error>{errors[field.id]}</FormHelperText>}
                </Box>
              );
            default:
              return (
                <Typography key={field.id} color="error">
                  Unknown field type: {field.type}
                </Typography>
              );
          }
        })}
        <Button type="submit" variant="contained" sx={{ mt: 2 }}>
          Submit
        </Button>
      </form>
    </Box>
  );
}
