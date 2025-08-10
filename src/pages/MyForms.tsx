import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../store';
import { loadSavedForms, loadFormIntoCurrent } from '../features/formSlice';
import { Box, Typography, List, ListItem, Button, Divider } from '@mui/material';

export default function MyForms() {
  const dispatch = useDispatch();
  const savedForms = useSelector((state: RootState) => state.forms.savedForms);

  useEffect(() => {
    dispatch(loadSavedForms());
  }, [dispatch]);

  const handleLoadForm = (id: string) => {
    dispatch(loadFormIntoCurrent(id));
    alert('Form loaded into current draft. You can now preview or edit it.');
  };

  if (savedForms.length === 0)
    return (
      <Box sx={{ p: 3 }}>
        <Typography>No saved forms found.</Typography>
      </Box>
    );

  return (
    <Box sx={{ maxWidth: 700, mx: 'auto', p: 3 }}>
      <Typography variant="h4" gutterBottom>
        My Saved Forms
      </Typography>
      <List>
        {savedForms.map((form) => (
          <React.Fragment key={form.id}>
            <ListItem
              secondaryAction={
                <Button variant="outlined" onClick={() => handleLoadForm(form.id)}>
                  Load
                </Button>
              }
            >
              <Typography>
                <strong>{form.name || 'Untitled Form'}</strong> <br />
                <small>Created: {form.createdAt ? new Date(form.createdAt).toLocaleString() : '-'}</small>
              </Typography>
            </ListItem>
            <Divider component="li" />
          </React.Fragment>
        ))}
      </List>
    </Box>
  );
}
