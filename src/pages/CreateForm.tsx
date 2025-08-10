import  { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../store';
import {
  addField, removeField, updateField, reorderFields, saveCurrentForm,
} from '../features/formSlice';
import type { FieldType, FieldConfig } from '../types';
import { v4 as uuidv4 } from 'uuid';
import {
  Button, TextField, Select, MenuItem, Switch, FormControlLabel, List, ListItem,
  Typography, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Box,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';

const FIELD_TYPES: { value: FieldType; label: string }[] = [
  { value: 'text', label: 'Text' },
  { value: 'number', label: 'Number' },
  { value: 'textarea', label: 'Textarea' },
  { value: 'select', label: 'Select' },
  { value: 'radio', label: 'Radio' },
  { value: 'checkbox', label: 'Checkbox' },
  { value: 'date', label: 'Date' },
];

type ValidationRulesForm = {
  required: boolean;
  minLength: string;
  maxLength: string;
  email: boolean;
  passwordRule: boolean;
};

export default function CreateForm() {
  const dispatch = useDispatch();
  const form = useSelector((state: RootState) => state.forms.currentForm);

  const [selectedType, setSelectedType] = useState<FieldType>('text');
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [formName, setFormName] = useState('');

  const updateFieldPartial = (id: string, changes: Partial<FieldConfig>) => {
    const f = form.fields.find(f => {
        console.log(f.id);           
        return f.id === id;         
      });
          if (!f) return;
    dispatch(updateField({ ...f, ...changes }));
  };

  const handleAddField = () => {
    const newField: FieldConfig = {
      id: uuidv4(),
      type: selectedType,
      label: `New ${FIELD_TYPES.find((t) => t.value === selectedType)?.label} Field`,
      defaultValue: ['checkbox'].includes(selectedType) ? [] : selectedType === 'select' ? '' : '',
      validations: { required: false },
      derived: null,
    };
    if (['select', 'radio', 'checkbox'].includes(selectedType)) {
      newField.options = ['Option 1', 'Option 2'];
    }
    dispatch(addField(newField));
  };

  const handleDeleteField = (id: string) => {
    dispatch(removeField(id));
  };

  const onDragEnd = (result: any) => {
    if (!result.destination) return;
    const items = Array.from(form.fields);
    const [removed] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, removed);
    dispatch(reorderFields(items));
  };

  const toggleDerived = (field: FieldConfig, enabled: boolean) => {
    if (enabled) {
      updateFieldPartial(field.id, {
        derived: {
          parents: [],
          formula: '',
        },
      });
    } else {
      updateFieldPartial(field.id, { derived: null });
    }
  };

  const updateDerivedParents = (field: FieldConfig, parentId: string, checked: boolean) => {
    if (!field.derived) return;
    let newParents = [...field.derived.parents];
    if (checked) {
      if (!newParents.includes(parentId)) newParents.push(parentId);
    } else {
      newParents = newParents.filter((p) => p !== parentId);
    }
    updateFieldPartial(field.id, { derived: { ...field.derived, parents: newParents } });
  };

  const updateDerivedFormula = (field: FieldConfig, formula: string) => {
    if (!field.derived) return;
    updateFieldPartial(field.id, { derived: { ...field.derived, formula } });
  };

  const handleValidationChange = (
    field: FieldConfig,
    key: keyof ValidationRulesForm,
    value: boolean | string
  ) => {
    const validations = { ...(field.validations ?? {}) };
    if (value === false || value === '') {
      delete validations[key as keyof ValidationRulesForm];
    } else {
      if (key === 'minLength' || key === 'maxLength') {
        validations[key] = value === '' ? undefined : Number(value);
      } else {
        validations[key] = value as boolean;
      }
    }
    updateFieldPartial(field.id, { validations });
  };

  const handleDefaultValueChange = (field: FieldConfig, value: any) => {
    updateFieldPartial(field.id, { defaultValue: value });
  };

  const handleSaveForm = () => {
    if (!formName.trim()) return;
    dispatch(saveCurrentForm({ name: formName.trim() }));
    setFormName('');
    setSaveDialogOpen(false);
  };

  return (
    <Box sx={{ maxWidth: 900, margin: 'auto', p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Create Form
      </Typography>

      {/* Add field selector */}
      <Box sx={{ display: 'flex', mb: 3, alignItems: 'center' }}>
        <Select
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value as FieldType)}
          size="small"
          sx={{ mr: 2, minWidth: 160 }}
        >
          {FIELD_TYPES.map((ft) => (
            <MenuItem key={ft.value} value={ft.value}>
              {ft.label}
            </MenuItem>
          ))}
        </Select>
        <Button variant="contained" onClick={handleAddField}>
          Add Field
        </Button>

        <Button
          variant="outlined"
          sx={{ ml: 'auto' }}
          onClick={() => setSaveDialogOpen(true)}
          disabled={form.fields.length === 0}
        >
          Save Form
        </Button>
      </Box>

      {/* Fields list with drag and drop */}
      <DragDropContext onDragEnd={onDragEnd}>
        <Droppable droppableId="fields">
          {(provided) => (
            <List
              sx={{
                bgcolor: 'background.paper',
                borderRadius: 1,
                p: 1,
                minHeight: 100,
              }}
              {...provided.droppableProps}
              ref={provided.innerRef}
            >
              {form.fields.length === 0 && (
                <Typography variant="body2" color="text.secondary" sx={{ p: 2 }}>
                  No fields added yet.
                </Typography>
              )}

              {form.fields.map((field, index) => (
                <Draggable key={field.id} draggableId={field.id} index={index}>
                  {(provided) => (
                    <ListItem
                      sx={{
                        bgcolor: '#f9f9f9',
                        mb: 2,
                        borderRadius: 1,
                        flexDirection: 'column',
                        alignItems: 'flex-start',
                        gap: 1,
                      }}
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      {...provided.dragHandleProps}
                    >
                      {/* Header row with label, delete */}
                      <Box sx={{ width: '100%', display: 'flex', alignItems: 'center' }}>
                        <Typography variant="subtitle1" sx={{ flexGrow: 1 }}>
                          {field.label || '(No label)'}
                        </Typography>
                        <IconButton
                          edge="end"
                          aria-label="delete"
                          onClick={() => handleDeleteField(field.id)}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Box>

                      <TextField
                        label="Label"
                        size="small"
                        value={field.label}
                        onChange={(e) => updateFieldPartial(field.id, { label: e.target.value })}
                        fullWidth
                        sx={{ mb: 1 }}
                      />

                      <FormControlLabel
                        control={
                          <Switch
                            checked={field.validations?.required || false}
                            onChange={(e) =>
                              handleValidationChange(field, 'required', e.target.checked)
                            }
                          />
                        }
                        label="Required"
                        sx={{ mb: 1 }}
                      />

                      {/* Default value */}
                      {(field.type === 'text' ||
                        field.type === 'number' ||
                        field.type === 'textarea' ||
                        field.type === 'date') && (
                        <TextField
                          label="Default Value"
                          size="small"
                          type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : 'text'}
                          value={field.defaultValue ?? ''}
                          onChange={(e) =>
                            handleDefaultValueChange(
                              field,
                              field.type === 'number' ? Number(e.target.value) : e.target.value
                            )
                          }
                          fullWidth
                          sx={{ mb: 1 }}
                          InputLabelProps={field.type === 'date' ? { shrink: true } : undefined}
                        />
                      )}
                      

                      {/* Options for choice fields */}
                      {['select', 'radio', 'checkbox'].includes(field.type) && (
                        <TextField
                          label="Options (comma separated)"
                          size="small"
                          value={field.options?.join(', ') || ''}
                          onChange={(e) =>
                            updateFieldPartial(field.id, {
                              options: e.target.value
                                .split(',')
                                .map((opt) => opt.trim())
                                .filter(Boolean),
                            })
                          }
                          fullWidth
                          sx={{ mb: 1 }}
                        />
                      )}

                      {/* Validation rules */}
                      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 1 }}>
                        <FormControlLabel
                          control={
                            <Switch
                              checked={field.validations?.minLength !== undefined}
                              onChange={(e) =>
                                handleValidationChange(
                                  field,
                                  'minLength',
                                  e.target.checked ? '1' : ''
                                )
                              }
                            />
                          }
                          label="Min Length"
                        />
                        {field.validations?.minLength !== undefined && (
                          <TextField
                            type="number"
                            size="small"
                            value={field.validations.minLength || ''}
                            inputProps={{ min: 1 }}
                            onChange={(e) =>
                              handleValidationChange(field, 'minLength', e.target.value)
                            }
                            sx={{ width: 80 }}
                          />
                        )}

                        <FormControlLabel
                          control={
                            <Switch
                              checked={field.validations?.maxLength !== undefined}
                              onChange={(e) =>
                                handleValidationChange(
                                  field,
                                  'maxLength',
                                  e.target.checked ? '10' : ''
                                )
                              }
                            />
                          }
                          label="Max Length"
                        />
                        {field.validations?.maxLength !== undefined && (
                          <TextField
                            type="number"
                            size="small"
                            value={field.validations.maxLength || ''}
                            inputProps={{ min: 1 }}
                            onChange={(e) =>
                              handleValidationChange(field, 'maxLength', e.target.value)
                            }
                            sx={{ width: 80 }}
                          />
                        )}

                        <FormControlLabel
                          control={
                            <Switch
                              checked={field.validations?.email || false}
                              onChange={(e) => handleValidationChange(field, 'email', e.target.checked)}
                            />
                          }
                          label="Email Format"
                        />

                        <FormControlLabel
                          control={
                            <Switch
                              checked={field.validations?.passwordRule || false}
                              onChange={(e) =>
                                handleValidationChange(field, 'passwordRule', e.target.checked)
                              }
                            />
                          }
                          label="Password Rule"
                        />
                      </Box>

                      {/* Derived Fields */}
                      <Box sx={{ borderTop: '1px solid #ddd', pt: 1, width: '100%' }}>
                        <FormControlLabel
                          control={
                            <Switch
                              checked={field.derived !== null}
                              onChange={(e) => toggleDerived(field, e.target.checked)}
                            />
                          }
                          label="Derived Field (computed from others)"
                        />

                        {field.derived && (
                          <>
                            <Typography variant="subtitle2" sx={{ mt: 1 }}>
                              Select Parent Fields:
                            </Typography>
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 1 }}>
                              {form.fields
                                .filter((f) => f.id !== field.id)
                                .map((parent) => (
                                  <FormControlLabel
                                    key={parent.id}
                                    label={parent.label || parent.type}
                                    control={
                                      <Switch
                                        checked={field.derived?.parents.includes(parent.id) || false}
                                        onChange={(e) =>
                                          updateDerivedParents(field, parent.id, e.target.checked)
                                        }
                                      />
                                    }
                                  />
                                ))}
                            </Box>

                            <TextField
                              label="Formula (use {{fieldId}} placeholders)"
                              size="small"
                              fullWidth
                              multiline
                              minRows={2}
                              value={field.derived.formula}
                              onChange={(e) => updateDerivedFormula(field, e.target.value)}
                            />
                          </>
                        )}
                      </Box>
                    </ListItem>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </List>
          )}
        </Droppable>
      </DragDropContext>

      {/* Save form dialog */}
      <Dialog open={saveDialogOpen} onClose={() => setSaveDialogOpen(false)}>
        <DialogTitle>Save Form</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            label="Form Name"
            fullWidth
            value={formName}
            onChange={(e) => setFormName(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSaveDialogOpen(false)}>Cancel</Button>
          <Button disabled={!formName.trim()} variant="contained" onClick={handleSaveForm}>
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
