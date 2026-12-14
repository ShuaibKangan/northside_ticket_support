
import './EditTicketPage.css';
import * as Mui from '@mui/material';
import { Link, useParams, useNavigate } from 'react-router';
import { useState, useEffect } from 'react';
import type { FormEvent } from 'react';
import { supabase } from '../lib/supabase';

interface Employee {
  employee_name: string;
  employee_department: string;
}

function EditTicketPage() {

  const { id } = useParams();
  const navigate = useNavigate();

  const [employee, setEmployee] = useState<Employee | null>(null);

  const [issueType, setIssueType] = useState<string>("");
  const [issue, setIssue] = useState<string>("");
  const [status, setStatus] = useState<string>("");

  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [dialogOpen, setDialogOpen] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");

  const issueTypes: string[] = [
    "Hardware",
    "Software",
    "Network",
    "Other"
  ];

  const ticketStatuses: string[] = [
    "Open",
    "In Progress",
    "Resolved",
    "Closed"
  ];

  // Retrieve the existing support ticket
  useEffect(() => {

    async function fetchTicket() {

      setLoading(true);
      setErrorMessage("");
      setEmployee(null);

      try {

        if (!id || !/^[1-9]\d*$/.test(id)) {
          throw new Error("Invalid ticket reference.");
        }

        const { data: ticketData, error: ticketError } =
          await supabase
            .from('support_ticket')
            .select('*')
            .eq('reference_id', Number(id))
            .single();

        if (ticketError) throw ticketError;

        const { data: employeeData, error: employeeError } =
          await supabase
            .from('employee')
            .select('employee_name, employee_department')
            .eq('employee_id', ticketData.employee_id)
            .single();

        if (employeeError) throw employeeError;

        setEmployee(employeeData);
        setIssueType(ticketData.category);
        setIssue(ticketData.issue);
        setStatus(ticketData.status);

      } catch (error) {

        setErrorMessage(
          error &&
          typeof error === 'object' &&
          'message' in error
            ? String(error.message)
            : "Unable to retrieve support ticket."
        );

      } finally {

        setLoading(false);

      }
    }

    fetchTicket();

  }, [id]);

  // Validate the information before saving
  function handleSubmit(event: FormEvent<HTMLFormElement>) {

    event.preventDefault();

    if (
      !issueTypes.includes(issueType) ||
      !issue.trim() ||
      !ticketStatuses.includes(status)
    ) {

      setErrorMessage("Please complete all required fields.");
      return;

    }

    if (issue.trim().length > 2000) {

      setErrorMessage(
        "The issue description cannot exceed 2000 characters."
      );

      return;

    }

    setErrorMessage("");
    setDialogOpen(true);
  }

  // Update the selected support ticket
  async function confirmUpdate() {

    if (saving || !id || !employee) return;

    setSaving(true);
    setErrorMessage("");

    try {

      const { error } = await supabase
        .from('support_ticket')
        .update({
          category: issueType,
          issue: issue.trim(),
          status: status
        })
        .eq('reference_id', Number(id))
        .select('reference_id')
        .single();

      if (error) throw error;

      setDialogOpen(false);

      navigate(`/tickets/${id}`, {
        state: { updated: true }
      });

    } catch (error) {

      setDialogOpen(false);

      setErrorMessage(
        error &&
        typeof error === 'object' &&
        'message' in error
          ? String(error.message)
          : "Unable to update support ticket."
      );

    } finally {

      setSaving(false);

    }
  }

  return (

    <form
      className="EditTicketPage"
      onSubmit={handleSubmit}
    >

      <Mui.Typography variant="h4" component="h2">
        Edit Support Ticket #{id}
      </Mui.Typography>

      {loading && <Mui.CircularProgress />}

      {errorMessage && (
        <Mui.Alert severity="error">
          {errorMessage}
        </Mui.Alert>
      )}

      {!loading && employee && (

        <>

          <Mui.Typography variant="h5">
            Employee Information
          </Mui.Typography>

          <Mui.TextField
            className="EditTicketInput"
            label="Employee Name"
            value={employee.employee_name}
            disabled
          />

          <Mui.TextField
            className="EditTicketInput"
            label="Department"
            value={employee.employee_department}
            disabled
          />

          <Mui.Typography variant="h5">
            Ticket Information
          </Mui.Typography>

          <Mui.TextField
            className="EditTicketInput"
            label="Issue Type"
            value={issueType}
            onChange={(event) =>
              setIssueType(event.target.value)
            }
            select
            required
            disabled={saving}
          >

            {issueTypes.map((type) => (
              <Mui.MenuItem key={type} value={type}>
                {type}
              </Mui.MenuItem>
            ))}

          </Mui.TextField>

          <Mui.TextField
            className="EditTicketInput"
            label="Ticket Status"
            value={status}
            onChange={(event) =>
              setStatus(event.target.value)
            }
            select
            required
            disabled={saving}
          >

            {ticketStatuses.map((ticketStatus) => (
              <Mui.MenuItem
                key={ticketStatus}
                value={ticketStatus}
              >
                {ticketStatus}
              </Mui.MenuItem>
            ))}

          </Mui.TextField>

          <Mui.TextField
            className="EditTicketIssue"
            label="Issue Description"
            value={issue}
            onChange={(event) =>
              setIssue(event.target.value)
            }
            multiline
            rows={10}
            required
            disabled={saving}
          />

          <Mui.Button
            variant="contained"
            type="submit"
            disabled={saving}
          >
            Save Changes
          </Mui.Button>

        </>

      )}

      <Mui.Button
        variant="outlined"
        component={Link}
        to={`/tickets/${id}`}
        disabled={saving}
      >
        Cancel
      </Mui.Button>

      <Mui.Button
        variant="outlined"
        component={Link}
        to="/tickets"
        disabled={saving}
      >
        Back to Support Tickets
      </Mui.Button>

      <Mui.Button
        variant="outlined"
        component={Link}
        to="/"
        disabled={saving}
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
        aria-labelledby="update-ticket-title"
      >

        <Mui.DialogTitle id="update-ticket-title">
          Confirm Ticket Changes
        </Mui.DialogTitle>

        <Mui.DialogContent>

          <Mui.DialogContentText>
            Are you sure you want to save these changes
            to your support ticket?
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
            onClick={confirmUpdate}
          >
            {saving ? "Saving..." : "Confirm Changes"}
          </Mui.Button>

        </Mui.DialogActions>

      </Mui.Dialog>

    </form>
  );
}

export default EditTicketPage;
