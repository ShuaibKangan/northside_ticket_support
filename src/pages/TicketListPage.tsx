
import './TicketListPage.css';
import * as Mui from '@mui/material';
import { Link } from 'react-router';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

interface Employee {
  employee_id: number;
  employee_name: string;
  employee_department: string;
}

interface Ticket {
  reference_id: number;
  employee_id: number;
  category: string;
  issue: string;
  status: string;
}

interface TicketDetails extends Ticket {
  employeeName: string;
  employeeDepartment: string;
}

function TicketListPage() {

  const [tickets, setTickets] = useState<TicketDetails[]>([]);
  const [search, setSearch] = useState<string>("");
  const [filter, setFilter] = useState<
    "all" | "active" | "completed"
  >("all");

  const [loading, setLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string>("");

  useEffect(() => {

    async function fetchTickets() {

      try {

        // Retrieve all support tickets
        const { data: ticketData, error: ticketError } =
          await supabase
            .from('support_ticket')
            .select('reference_id, employee_id, category, issue, status')
            .order('reference_id', { ascending: false });

        if (ticketError) throw ticketError;

        // Retrieve employee information
        const { data: employeeData, error: employeeError } =
          await supabase
            .from('employee')
            .select('employee_id, employee_name, employee_department');

        if (employeeError) throw employeeError;

        const employees: Employee[] = employeeData ?? [];
        const supportTickets: Ticket[] = ticketData ?? [];

        // Combine the ticket and employee information
        const combinedTickets: TicketDetails[] =
          supportTickets.map((ticket) => {

            const employee = employees.find(
              (employee) =>
                employee.employee_id === ticket.employee_id
            );

            return {
              ...ticket,
              employeeName:
                employee?.employee_name ?? "Unknown",
              employeeDepartment:
                employee?.employee_department ?? "Unknown"
            };
          });

        setTickets(combinedTickets);

      } catch (error) {

        setErrorMessage(
          error &&
            typeof error === 'object' &&
            'message' in error
            ? String(error.message)
            : "Unable to retrieve support tickets."
        );

      } finally {

        setLoading(false);

      }
    }

    fetchTickets();

  }, []);

  // Search through the ticket information
  const filteredTickets = tickets.filter((ticket) => {

    const searchText = search.trim().toLowerCase();

    return (
      String(ticket.reference_id).includes(searchText) ||
      `#${ticket.reference_id}`.includes(searchText) ||
      ticket.employeeName.toLowerCase().includes(searchText) ||
      ticket.employeeDepartment.toLowerCase().includes(searchText) ||
      ticket.category.toLowerCase().includes(searchText) ||
      ticket.issue.toLowerCase().includes(searchText) ||
      ticket.status.toLowerCase().includes(searchText)
    );
  });

  // Separate active and completed tickets
  const activeTickets = filteredTickets.filter(
    (ticket) =>
      ticket.status === "Open" ||
      ticket.status === "In Progress"
  );

  const completedTickets = filteredTickets.filter(
    (ticket) =>
      ticket.status === "Resolved" ||
      ticket.status === "Closed"
  );

  // Reusable function for displaying ticket cards
  function renderTicket(ticket: TicketDetails) {

    return (
      <Mui.Paper
        key={ticket.reference_id}
        className="SupportTicketCard"
        elevation={2}
      >

        <Mui.Typography variant="h6">
          Support Ticket #{ticket.reference_id}
        </Mui.Typography>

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

        <Mui.Typography>
          <strong>Employee Name:</strong> {ticket.employeeName}
        </Mui.Typography>

        <Mui.Typography>
          <strong>Department:</strong> {ticket.employeeDepartment}
        </Mui.Typography>

        <Mui.Typography>
          <strong>Issue Type:</strong> {ticket.category}
        </Mui.Typography>

        <Mui.Typography className="TicketListDescription">
          <strong>Issue:</strong> {ticket.issue}
        </Mui.Typography>

        <Mui.Button
          variant="contained"
          component={Link}
          to={`/tickets/${ticket.reference_id}`}
        >
          View Ticket
        </Mui.Button>

      </Mui.Paper>
    );
  }

  return (
    <div className="TicketListPage">

      <Mui.Typography variant="h4" component="h2">
        Support Ticket Management
      </Mui.Typography>

      <Mui.TextField
        className="TicketSearch"
        label="Search Support Tickets"
        placeholder="Employee Name, department, reference or issue"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        variant="outlined"
      />

      <div className="TicketFilters">

        <Mui.Button
          variant={filter === "all" ? "contained" : "outlined"}
          onClick={() => setFilter("all")}
        >
          All Tickets
        </Mui.Button>

        <Mui.Button
          variant={filter === "active" ? "contained" : "outlined"}
          onClick={() => setFilter("active")}
        >
          Active Tickets
        </Mui.Button>

        <Mui.Button
          variant={filter === "completed" ? "contained" : "outlined"}
          onClick={() => setFilter("completed")}
        >
          Completed Tickets
        </Mui.Button>

      </div>

      {loading && <Mui.CircularProgress />}

      {errorMessage && (
        <Mui.Alert severity="error">
          {errorMessage}
        </Mui.Alert>
      )}

      {!loading && !errorMessage && (

        <>

          {(filter === "all" || filter === "active") && (

            <section className="TicketSection">

              <Mui.Typography variant="h5">
                Active Support Tickets ({activeTickets.length})
              </Mui.Typography>

              <Mui.Divider />

              {activeTickets.length === 0 ? (

                <Mui.Typography>
                  No active tickets found.
                </Mui.Typography>

              ) : (

                <div className="TicketGrid">
                  {activeTickets.map(renderTicket)}
                </div>

              )}

            </section>

          )}

          {(filter === "all" || filter === "completed") && (

            <section className="TicketSection">

              <Mui.Typography variant="h5">
                Completed Ticket History ({completedTickets.length})
              </Mui.Typography>

              <Mui.Divider />

              {completedTickets.length === 0 ? (

                <Mui.Typography>
                  No completed tickets found.
                </Mui.Typography>

              ) : (

                <div className="TicketGrid">
                  {completedTickets.map(renderTicket)}
                </div>

              )}

            </section>

          )}

        </>

      )}

      <Mui.Button
        variant="outlined"
        component={Link}
        to="/"
      >
        Return Home
      </Mui.Button>

    </div>
  );
}

export default TicketListPage;
