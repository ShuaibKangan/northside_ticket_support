
import './ViewTicketPage.css';
import * as Mui from '@mui/material';
import { Link, useParams, useNavigate, useLocation } from 'react-router';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

interface Ticket {
  reference_id: number;
  employee_id: number;
  it_id: number;
  category: string;
  issue: string;
  status: string;
}

interface Employee {
  employee_name: string;
  employee_department: string;
}

function ViewTicketPage() {

  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [employee, setEmployee] = useState<Employee | null>(null);

  const [loading, setLoading] = useState<boolean>(true);
  const [deleting, setDeleting] = useState<boolean>(false);
  const [dialogOpen, setDialogOpen] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");

  const [successOpen, setSuccessOpen] = useState<boolean>(
    Boolean(location.state?.created || location.state?.updated)
  );

  // Retrieve the ticket and employee information
  useEffect(() => {

    async function fetchTicket() {

      setLoading(true);
      setErrorMessage("");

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

        setTicket(ticketData);
        setEmployee(employeeData);

      } catch (error) {

        setTicket(null);
        setEmployee(null);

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

  // Delete the selected support ticket
  async function deleteTicket() {

    if (!ticket || deleting) return;

    setDeleting(true);
    setErrorMessage("");

    try {

      const { error } = await supabase
        .from('support_ticket')
        .delete()
        .eq('reference_id', ticket.reference_id)
        .select('reference_id')
        .single();

      if (error) throw error;

      setDialogOpen(false);
      navigate('/tickets');

    } catch (error) {

      setDialogOpen(false);

      setErrorMessage(
        error &&
          typeof error === 'object' &&
          'message' in error
          ? String(error.message)
          : "Unable to delete support ticket."
      );

    } finally {

      setDeleting(false);

    }
  }

  return (

    <div className="ViewTicketPage">

      <Mui.Typography variant="h4" component="h2">
        Support Ticket #{id}
      </Mui.Typography>

      {loading && <Mui.CircularProgress />}

      {errorMessage && (
        <Mui.Alert severity="error">
          {errorMessage}
        </Mui.Alert>
      )}

      {!loading && ticket && employee && (

        <>

          <Mui.Paper
            className="TicketDetails"
            elevation={3}
          >

            <Mui.Typography variant="h5">
              Employee Information
            </Mui.Typography>

            <Mui.Divider />

            <Mui.Typography>
              <strong>Employee Name:</strong> {employee.employee_name}
            </Mui.Typography>

            <Mui.Typography>
              <strong>Department:</strong> {employee.employee_department}
            </Mui.Typography>

            <Mui.Divider />

            <Mui.Typography variant="h5">
              Ticket Information
            </Mui.Typography>

            <Mui.Typography>
              <strong>Reference Number:</strong> #{ticket.reference_id}
            </Mui.Typography>

            <Mui.Typography>
              <strong>Issue Type:</strong> {ticket.category}
            </Mui.Typography>

            <Mui.Typography>
              <strong>Status: </strong>

              <Mui.Chip
                label={ticket.status}
                color={
                  ticket.status === "Open"
                    ? "info"
                    : ticket.status === "In Progress"
                      ? "warning"
                      : ticket.status === "Closed"
                        ? "error"
                        : "success"
                }
              />

            </Mui.Typography>

            <Mui.Divider />

            <Mui.Typography variant="h6">
              Issue Description
            </Mui.Typography>

            <Mui.Typography className="TicketDescription">
              {ticket.issue}
            </Mui.Typography>

          </Mui.Paper>

          <div className="TicketActions">

            <Mui.Button
              variant="contained"
              component={Link}
              to={`/tickets/${ticket.reference_id}/edit`}
            >
              Edit Ticket
            </Mui.Button>

            <Mui.Button
              variant="contained"
              color={
                ticket.status === "Open"
                  ? "info"
                  : ticket.status === "In Progress"
                    ? "warning"
                    : ticket.status === "Closed"
                      ? "error"
                      : "success"
              }
              >
            </Mui.Button>

        </div>

    </>

  )
}

      <Mui.Button
        variant="outlined"
        component={Link}
        to="/tickets"
      >
        Back to Support Tickets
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
          if (!deleting) {
            setDialogOpen(false);
          }
        }}
        aria-labelledby="delete-ticket-title"
      >

        <Mui.DialogTitle id="delete-ticket-title">
          Delete Support Ticket
        </Mui.DialogTitle>

        <Mui.DialogContent>

          <Mui.DialogContentText>
            Are you sure you want to delete this support ticket?
            This action cannot be undone.
          </Mui.DialogContentText>

        </Mui.DialogContent>

        <Mui.DialogActions>

          <Mui.Button
            disabled={deleting}
            onClick={() => setDialogOpen(false)}
          >
            Cancel
          </Mui.Button>

          <Mui.Button
            variant="contained"
            color="error"
            disabled={deleting}
            onClick={deleteTicket}
          >
            {deleting ? "Deleting..." : "Confirm Delete"}
          </Mui.Button>

        </Mui.DialogActions>

      </Mui.Dialog>

      <Mui.Snackbar
        open={successOpen}
        autoHideDuration={5000}
        onClose={() => setSuccessOpen(false)}
        anchorOrigin={{
          vertical: "top",
          horizontal: "right"
        }}
      >

        <Mui.Alert
          severity="success"
          variant="filled"
          onClose={() => setSuccessOpen(false)}
        >
          {location.state?.updated
            ? "Support ticket updated successfully."
            : "Support ticket created successfully."}
        </Mui.Alert>

      </Mui.Snackbar>

    </div >
  );
}

export default ViewTicketPage;
