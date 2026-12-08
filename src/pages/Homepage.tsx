import './HomePage.css'
import * as Mui from '@mui/material';
import { Link, useNavigate } from 'react-router';


interface Ticket {
  id: number;
  issue: string;
}


function HomePage(){

  const createTicketLink: string = "/tickets/create";
  const navigate = useNavigate();
  const tickets: Ticket[] = [
    { id: 1, issue: 'Computer not turning on' },
    { id: 2, issue: 'Software installation request' },
    { id: 3, issue: 'Network connectivity issues' },
  ];

  return (
    <div className="HomePage" >

      <Mui.Button 
        className = "CreateNewTicket" 
        variant = "contained" 
        component={Link}
        to={createTicketLink}> 
        create new support ticket
      </Mui.Button>

      <Mui.TextField className="ExistingTickets" select label="Existing support Tickets"  defaultValue=""
      onChange={(event) => navigate(`/tickets/${event.target.value}`)}>

      {tickets.map((ticket) => (
        <Mui.MenuItem key={ticket.id} value={ticket.id}> 
        #{ticket.id} - {ticket.issue}
        </Mui.MenuItem> 
      ))}
        
      </Mui.TextField>
    </div>
  );
}

export default HomePage;