
import './CreateTicketPage.css';
import * as Mui from '@mui/material';
import { Link, useNavigate } from 'react-router';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { supabase } from '../lib/supabase';

interface TicketFormData {
  firstName: string;
  department: string;
  issueType: string;
  issue: string;
}

function CreateTicketPage() {

  const navigate = useNavigate();

  const [firstName, setFirstName] = useState<string>("");
  const [department, setDepartment] = useState<string>("");
  const [issueType, setIssueType] = useState<string>("");
  const [issue, setIssue] = useState<string>("");

  const [dialogOpen, setDialogOpen] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [saving, setSaving] = useState<boolean>(false);

  const issueTypes: string[] = [
    "Hardware",
    "Software",
    "Network",
    "Other"
  ];

  function handleSubmit(event: FormEvent<HTMLFormElement>) {

    event.preventDefault();

    if (
      !firstName.trim() ||
      !department.trim() ||
      !issueTypes.includes(issueType) ||
      !issue.trim()
    ) {
      setErrorMessage("Please complete all required fields.");
      return;
    }

    if (
      firstName.trim().length > 100 ||
      department.trim().length > 100 ||
      issue.trim().length > 2000
    ) {
      setErrorMessage("One or more fields exceed the character limit.");
      return;
    }

    setErrorMessage("");
    setDialogOpen(true);
  }

  async function confirmSubmit() {

    if (saving) return;

    setSaving(true);
    setErrorMessage("");

    const ticket: TicketFormData = {
      firstName: firstName.trim(),
      department: department.trim(),
      issueType,
      issue: issue.trim()
    };

    try {

      // Retrieve the IT department
      const { data: itDepartment, error: itError } =
        await supabase
          .from('it')
          .select('it_id')
          .eq('department_name', 'IT Support')
          .single();

      if (itError) throw itError;

      // Find an employee using name and department
      const { data: existingEmployee, error: employeeError } =
        await supabase
          .from('employee')
          .select('employee_id')
          .eq('employee_name', ticket.firstName)
          .eq('employee_department', ticket.department)
          .maybeSingle();

      if (employeeError) throw employeeError;

      let employeeId: number;

      if (existingEmployee) {

        employeeId = existingEmployee.employee_id;

      } else {

        // Create a new employee
        const { data: newEmployee, error: insertEmployeeError } =
          await supabase
            .from('employee')
            .insert({
              employee_name: ticket.firstName,
              employee_department: ticket.department
            })
            .select('employee_id')
            .single();

        if (insertEmployeeError) throw insertEmployeeError;

        employeeId = newEmployee.employee_id;
      }

      // Create the support ticket
      const { data: newTicket, error: ticketError } =
        await supabase
          .from('support_ticket')
          .insert({
            employee_id: employeeId,
            it_id: itDepartment.it_id,
            category: ticket.issueType,
            issue: ticket.issue,
            status: 'Open'
          })
          .select('reference_id')
          .single();

      if (ticketError) throw ticketError;

      setDialogOpen(false);

      navigate(`/tickets/${newTicket.reference_id}`, {
        state: { created: true }
      });

    } catch (error) {

      setDialogOpen(false);

      setErrorMessage(
        error &&
        typeof error === 'object' &&
        'message' in error
          ? String(error.message)
          : "Unable to create support ticket."
      );

    } finally {

      setSaving(false);

    }
  }

  return (
    <form
      className="CreateTicketPage"
      onSubmit={handleSubmit}
    >

      <Mui.Typography variant="h4" component="h2">
        Create Support Ticket
      </Mui.Typography>

      <Mui.TextField
        className="TicketInputFirstName"
        label="Employee Name"
        value={firstName}
        onChange={(event) => setFirstName(event.target.value)}
        variant="outlined"
        required
      />

      <Mui.TextField
        className="TicketInputDepartment"
        label="Department"
        value={department}
        onChange={(event) => setDepartment(event.target.value)}
        variant="outlined"
        required
      />

      <Mui.TextField
        className="TicketInputIssueType"
        label="Issue Type"
        value={issueType}
        onChange={(event) => setIssueType(event.target.value)}
        variant="outlined"
        select
        required
      >

        {issueTypes.map((type) => (
          <Mui.MenuItem key={type} value={type}>
            {type}
          </Mui.MenuItem>
        ))}

      </Mui.TextField>

      <Mui.TextField
        className="TicketInputIssue"
        label="Describe your issue"
        value={issue}
        onChange={(event) => setIssue(event.target.value)}
        multiline
        rows={10}
        variant="outlined"
        required
      />

      {errorMessage && (
        <Mui.Alert severity="error">
          {errorMessage}
        </Mui.Alert>
      )}

      <Mui.Button
        className="submitButton"
        variant="contained"
        type="submit"
        disabled={saving}
      >
        Submit Support Ticket
      </Mui.Button>

      <Mui.Button
        variant="outlined"
        component={Link}
        to="/"
      >
        Return Home
      </Mui.Button>

      <Mui.Dialog
        open={dialogOpen}
        onClose={() => {
          if (!saving) {
            setDialogOpen(false);
          }
        }}
        aria-labelledby="confirm-ticket-title"
      >

        <Mui.DialogTitle id="confirm-ticket-title">
          Confirm Support Ticket
        </Mui.DialogTitle>

        <Mui.DialogContent>
          <Mui.DialogContentText>
            Are you sure you want to submit this support ticket?
          </Mui.DialogContentText>
        </Mui.DialogContent>

        <Mui.DialogActions>

          <Mui.Button
            type="button"
            variant="outlined"
            disabled={saving}
            onClick={() => setDialogOpen(false)}
          >
            Cancel
          </Mui.Button>

          <Mui.Button
            type="button"
            variant="contained"
            disabled={saving}
            onClick={confirmSubmit}
          >
            {saving ? "Submitting..." : "Confirm Submission"}
          </Mui.Button>

        </Mui.DialogActions>

      </Mui.Dialog>

    </form>
  );
}

export default CreateTicketPage;
