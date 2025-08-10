import { createSlice } from '@reduxjs/toolkit';
import type {  PayloadAction } from '@reduxjs/toolkit';
import type { FormSchema, FieldConfig } from '../types';
import { loadFormsFromStorage, saveFormsToStorage } from '../utils/storage';

const initialSaved = loadFormsFromStorage();

const initialState = {
  currentForm: { id: 'draft', fields: [] } as FormSchema,
  savedForms: initialSaved as FormSchema[],
};

const formSlice = createSlice({
  name: 'forms',
  initialState,
  reducers: {
    setCurrentForm(state, action: PayloadAction<FormSchema>) {
      state.currentForm = action.payload;
    },
    addField(state, action: PayloadAction<FieldConfig>) {
      state.currentForm.fields.push(action.payload);
    },
    updateField(state, action: PayloadAction<FieldConfig>) {
      state.currentForm.fields = state.currentForm.fields.map(
        (f) => (f.id === action.payload.id ? action.payload : f)
      );
    },
    removeField(state, action: PayloadAction<string>) {
      state.currentForm.fields = state.currentForm.fields.filter(
        (f) => f.id !== action.payload
      );
    },
    reorderFields(state, action: PayloadAction<FieldConfig[]>) {
      state.currentForm.fields = action.payload;
    },
    saveCurrentForm(state, action: PayloadAction<{ name: string }>) {
      const formToSave: FormSchema = {
        ...state.currentForm,
        id: 'form_' + Date.now(),
        name: action.payload.name,
        createdAt: new Date().toISOString(),
      };
      state.savedForms.push(formToSave);
      saveFormsToStorage(state.savedForms);
    },
    loadSavedForms(state) {
      state.savedForms = loadFormsFromStorage();
    },
    loadFormIntoCurrent(state, action: PayloadAction<string>) {
      const f = state.savedForms.find((s) => s.id === action.payload);
      if (f) state.currentForm = JSON.parse(JSON.stringify(f));
    },
    resetCurrentForm(state) {
      state.currentForm = { id: 'draft', fields: [] };
    },
  },
});

export const {
  setCurrentForm,
  addField,
  updateField,
  removeField,
  reorderFields,
  saveCurrentForm,
  loadSavedForms,
  loadFormIntoCurrent,
  resetCurrentForm,
} = formSlice.actions;

export default formSlice.reducer;
